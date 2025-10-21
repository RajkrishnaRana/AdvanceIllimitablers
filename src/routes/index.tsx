import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {NavigationContainer} from '@react-navigation/native';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useAuthStore} from '../store/authStore';
import CustomTabBar from './CustomTabBar';
import {Image, ImageSourcePropType} from 'react-native';
import {bottomTabIcons} from '../constants/bottomTabIcons';
import React, {memo, useEffect, useState} from 'react';
import MyAttendanceScreen from '../screens/MyAttendanceScreen';
import {postData} from '../utils/apiHelper';
import SplashScreen from '../screens/SplashScreen';
import NetInfo from '@react-native-community/netinfo';
import NoInternetScreen from '../screens/NoInternetScreen';
import MyLeaveScreen from '../screens/MyLeaveScreen';
import AnnouncementScreen from '../screens/AnnouncementScreen';
import LateScreen from '../screens/LateScreen';
import ApplyForLeaveScreen from '../screens/ApplyForLeaveScreen';
import Toast from 'react-native-toast-message';
import TokenTestScreen from '../screens/TokenTestScreen';
import {useQueryClient} from '@tanstack/react-query';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

interface Props {
    name: ImageSourcePropType;
    size: number;
    color: string;
}

const TabBarIcons = memo(({name, size, color}: Props) => {
    return (
        <Image
            source={name}
            style={{
                height: size,
                width: size,
                tintColor: color,
            }}
        />
    );
});

const BottomTabNavigator = () => {
    return (
        <Tab.Navigator
            initialRouteName="Dashboard"
            tabBar={props => <CustomTabBar {...props} />}
            screenOptions={{
                headerShown: false,
                animation: 'shift',
            }}>
            <Tab.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    headerShown: false,
                    tabBarIcon: ({color, size}) => <TabBarIcons name={bottomTabIcons.home} color={color} size={size} />,
                }}
            />

            {/* ATTENDANCE TAB */}
            <Tab.Screen
                name="My Attendance"
                component={MyAttendanceScreen}
                options={{
                    tabBarIcon: ({color, size}) => <TabBarIcons name={bottomTabIcons.myAttendance} color={color} size={size} />,
                }}
            />
            {/* <Tab.Screen
                name="Testing"
                component={TestingScreen}
                options={{
                    tabBarIcon: ({color, size}) => <TabBarIcons name={bottomTabIcons.myAttendance} color={color} size={size} />,
                }}
            /> */}

            {/* LATE ARRIVAL TAB */}
            <Tab.Screen
                name="Late"
                component={LateScreen}
                options={{
                    tabBarIcon: ({color, size}) => <TabBarIcons name={bottomTabIcons.late} color={color} size={size} />,
                }}
            />

            {/* LEAVE TAB */}
            <Tab.Screen
                name="Leave"
                component={MyLeaveScreen} //scrren to be changed
                options={{
                    tabBarIcon: ({color, size}) => <TabBarIcons name={bottomTabIcons.leave} color={color} size={size} />,
                }}
            />

            {/* ANNOUNCEMENT TAB */}
            <Tab.Screen
                name="Announcement"
                component={AnnouncementScreen}
                options={{
                    tabBarIcon: ({color, size}) => <TabBarIcons name={bottomTabIcons.announcement} color={color} size={size} />,
                }}
            />
        </Tab.Navigator>
    );
};

const AuthStack = () => {
    return (
        <Stack.Navigator screenOptions={{headerShown: false, animation: 'default'}}>
            <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
    );
};

const AppStack = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="Home" component={BottomTabNavigator} options={{headerShown: false}} />
            <Stack.Screen
                name="ApplyForLeave"
                component={ApplyForLeaveScreen}
                options={{
                    headerShown: false,
                    animation: 'fade_from_bottom', // Removes dimming effect
                }}
            />
            <Stack.Screen
                name="TokenTestScreen"
                component={TokenTestScreen}
                options={{
                    headerShown: false,
                    animation: 'none', // Removes dimming effect
                }}
            />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{headerShown: false, animation: 'fade_from_bottom'}} />
        </Stack.Navigator>
    );
};

export default function MainRoute() {
    const queryClient = useQueryClient();
    const [isLoading, setIsLoading] = useState(true);
    const {isAuthenticated, email, token, logout} = useAuthStore();
    const [isNoInternet, setIsNoInternet] = useState(false);

    // User Net connection checking event -------------->
    useEffect(() => {
        // Token Validation Check ------------------>
        const fetchData = async () => {
            try {
                setIsLoading(true);
                const url = 'https://illimitable.in/app/mobile/validate-token.json';

                console.log({token});
                const res = await postData(url, {token});

                if (res?.tokenExpired === true && token !== null) {
                    Toast.show({
                        type: 'info',
                        text1: 'Token Expires, Please login again',
                        visibilityTime: 4000,
                    });

                    logout(); // Logout if token is invalid
                    queryClient.clear();
                    return;
                }
            } catch (error) {
                if (error instanceof TypeError && error.message === 'Network request failed') {
                    setIsNoInternet(true);
                } else {
                    console.error('Token validation error:', error);

                    if (email !== null && token !== null) {
                        Toast.show({
                            type: 'error',
                            text1: `${error}`,
                            visibilityTime: 4000,
                        });
                        logout(); // Logout if token validation failed
                        queryClient.clear();
                    }
                }
            } finally {
                setTimeout(() => {
                    setIsLoading(false); // Hide splash screen after validation
                }, 200); // Optional delay for splash effect
            }
        };

        const checkInternet = NetInfo.addEventListener(state => {
            if (!state.isConnected) {
                setIsNoInternet(true);
            } else {
                fetchData();
            }
        });
        return () => {
            checkInternet();
        };
    }, [token, email, logout, queryClient]);

    if (isNoInternet) {
        return <NoInternetScreen setIsNoInternet={setIsNoInternet} />;
    }

    if (isLoading) {
        return <SplashScreen />; // Show SplashScreen while checking authentication
    }

    return <NavigationContainer>{isAuthenticated ? <AppStack /> : <AuthStack />}</NavigationContainer>;
}
