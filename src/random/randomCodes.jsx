import React from 'react';
import {View, TouchableOpacity, StyleSheet, Text} from 'react-native';

const App = () => {
    const handleFabPress = () => {
        // Add your button action here
        console.log('FAB pressed!');
    };

    return (
        <View style={styles.container}>
            {/* Your other content goes here */}

            {/* Floating Action Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={handleFabPress}
                activeOpacity={0.7}>
                <Text style={styles.fabIcon}>+</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        position: 'relative',
    },
    fab: {
        position: 'absolute',
        width: 56,
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
        right: 20,
        bottom: 20,
        backgroundColor: '#007AFF',
        borderRadius: 28,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    fabIcon: {
        fontSize: 24,
        color: 'white',
    },
});

export default App;


import React, {useCallback, useRef, useState} from 'react';
import {
    SafeAreaView,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    ScrollView,
    ActivityIndicator,
    Animated,
} from 'react-native';
import {Svg, Circle, Path} from 'react-native-svg';
import CustomTabHeader from '../components/CustomTabHeader';
import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import BigButton from '../components/buttons/BigButton';
import {Colors} from '../common/colors';
import {TabView, SceneMap, TabBar} from 'react-native-tab-view';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import HistoryScreen from './LeaveScreen/HistoryScreen';
import ApprovalsScreen from './LeaveScreen/ApprovalsScreen';
import BrokerButton from '../components/segmentControl/BrokerButton';
import {isTab} from '../utils/isTab';
import {useAuthStore} from '../store/authStore';
import useFetch from '../hooks/useFetch';
import NoDataFound from '../components/lottieComponent/NoDataFound';
import {FloatingAction} from 'react-native-floating-action'; // Import FloatingAction
import {postData} from '../utils/apiHelper';
// import CircularProgress from '../components/cards/CircularProgress';

interface CircularProgressProps {
    size: number;
    strokeWidth: number;
    percentage: number;
    color: string;
    children: React.ReactNode;
}
interface SmallCircularProgress {
    data: any;
    size: number;
    maxCount: number;
    days: number;
    title: string;
    strokeWidth: number;
    percentage: number;
    color: string;
    children: React.ReactNode;
}

const CircularProgress: React.FC<CircularProgressProps> = ({
    size,
    strokeWidth,
    percentage,
    color,
    children,
}) => {
    console.log(percentage);

    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <View
            style={{
                width: size,
                height: size,
                alignItems: 'center',
                justifyContent: 'center',
            }}>
            <Svg width={size} height={size}>
                <Circle
                    stroke="#E6E6E6"
                    fill="none"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                />
                <Circle
                    stroke={color}
                    fill="none"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    transform={`rotate(-90, ${size / 2}, ${size / 2})`}
                />
            </Svg>
            <View style={styles.circleContent}>{children}</View>
        </View>
    );
};

const SmallCircularProgress: React.FC<SmallCircularProgress> = ({
    data,
    maxCount,
    size,
    days,
    color,
    title,
}) => {
    // const percentage = (data.days / data.maxCount) * 100;

    // const percentage = (leave.days / leave.maxCount) * 100;

    return (
        <View style={styles.smallCircleContainer}>
            <CircularProgress
                size={size}
                strokeWidth={4}
                percentage={(days / maxCount) * 100}
                color={color}>
                <Text style={styles.smallCircleValue}>{days}</Text>
            </CircularProgress>
            <Text style={styles.smallCircleTitle}>{title}</Text>
        </View>
    );
};

const MyLeaveScreen2 = () => {
    const navigation = useNavigation();

    // ZUSTAND STATES ----------------------------------------------------------------------------------------------------
    const token = useAuthStore(s => s.token);
    const deviceId = useAuthStore(s => s.deviceId);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [data, setData] = useState();

    // FETCH API HANDLING ------------------------------->
    async function fetchData() {
        try {
            setLoading(true);
            const initialPostData = {
                token: token,
                deviceId: deviceId,
            };
            console.log(initialPostData);

            const url =
                'https://illimitable.in/app/mobile/my-leave-balance.json';
            const res = await postData(url, initialPostData);
            setData(res);
            console.log(res);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    // SIDE EFFECTS -------------------------------------->
    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, []), // Runs every time `showmonth.exactDate` changes
    );

    // NORMAL STATES ----------------------------------------------------------------------------------------------------
    // const [loading, setLoading] = useState(false);
    const [toggleBrokerButton, setToggleBrokerButton] = useState(true);
    const scrollY = useRef(new Animated.Value(0)).current;
    const fabOpacity = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0], // Fades out the FAB as user scrolls down
        extrapolate: 'clamp',
    });

    // const hardCodedData = {
    //     totalLeaves: 16,
    //     usedLeaves: 2.5,
    //     leaveTypes: [
    //         {
    //             _id: '67a88de64d65ad53b9d0b5d0',
    //             maxCount: 15,
    //             name: 'Casual Leave',
    //             days: 2.5,
    //         },
    //         {
    //             _id: '67a88dfc4d65ad53b9d0b5d1',
    //             maxCount: 12,
    //             name: 'Sick Leave',
    //             days: 0,
    //         },
    //     ],
    // };
    // Dummy Data

    return (
        <View style={styles.container}>
            {/* Header ---------------------------------------- */}
            <CustomTabHeader title="My Leave" />

            {loading ? (
                <View
                    style={{
                        flex: 1,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                    <ActivityIndicator
                        size="large"
                        color={Colors.LIGHT_BLUE}
                        style={styles.loader}
                    />
                </View>
            ) : (
                <>
                    <Animated.ScrollView
                        onScroll={Animated.event(
                            [{nativeEvent: {contentOffset: {y: scrollY}}}],
                            {useNativeDriver: true},
                        )}
                        scrollEventThrottle={16} // Ensures smooth tracking
                        stickyHeaderIndices={[2]}
                        contentContainerStyle={styles.scrollViewStyle}>
                        {/* 3 Circles view ----------------------------------------*/}
                        <View style={styles.mainCircleContainer}>
                            {/* Casual Leaves------------- */}
                            <SmallCircularProgress
                                size={wp(15)}
                                maxCount={data?.doc?.leaveTypes[0]?.maxCount}
                                days={data?.doc?.leaveTypes[0]?.days}
                                // days={14}
                                color="#06D6A0"
                                title={data?.doc?.leaveTypes[0]?.name}
                            />

                            {/* Leave Balance ------------- */}
                            <CircularProgress
                                size={wp(46)}
                                strokeWidth={16}
                                percentage={
                                    (data?.doc?.usedLeaves /
                                        data?.doc?.totalLeaves) *
                                    100
                                }
                                // percentage={(15 / hardCodedData?.totalLeaves) * 100}
                                color="#C183E3">
                                <Text style={styles.balanceNumber}>
                                    {data?.doc?.usedLeaves}
                                </Text>
                                <Text style={styles.balanceText}>
                                    Leave Balance
                                </Text>
                            </CircularProgress>

                            {/* Sick Leaves------------- */}
                            <SmallCircularProgress
                                size={wp(15)}
                                maxCount={data?.doc?.leaveTypes[1]?.maxCount}
                                days={data?.doc?.leaveTypes[1]?.days}
                                // days={}
                                color="#FF9F1C"
                                title={data?.doc?.leaveTypes[1]?.name}
                            />
                        </View>

                        {/* Leave Stats, Total leaves, Used Leaves Row ---------------------------------------- */}
                        <View style={styles.statsContainer}>
                            <View style={styles.statItem}>
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                    }}>
                                    <View style={styles.statDot} />
                                    <Text style={styles.statLabel}>
                                        Total Leave
                                    </Text>
                                </View>
                                <Text style={styles.statValue}>
                                    {data?.doc?.totalLeaves}
                                </Text>
                            </View>
                            <View style={styles.statItem}>
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                    }}>
                                    <View
                                        style={[
                                            styles.statDot,
                                            {backgroundColor: '#C183E3'},
                                        ]}
                                    />
                                    <Text style={styles.statLabel}>
                                        Used Leave
                                    </Text>
                                </View>
                                <Text style={styles.statValue}>
                                    {data?.doc?.usedLeaves}
                                </Text>
                            </View>
                        </View>

                        {/* <---------------------------TABS TOGGLE BUTTON ------------------------------> */}
                        <View style={styles.tabsContainer}>
                            <BrokerButton
                                toggleBrokerButton={toggleBrokerButton}
                                setToggleBrokerButton={setToggleBrokerButton}
                                first="History"
                                second="Approvals"
                                textStyle={styles.brokerButtonText}
                                touchButtonStyle={styles.customStyle}
                            />
                        </View>

                        {/* <--------------------------- HISTORY / APPROVALS ------------------------------> */}
                        <View>
                            {toggleBrokerButton ? (
                                <HistoryScreen
                                    key="history"
                                    //   filterVisible={filterVisible}
                                    //   refreshing={refreshing}
                                    //   onRefresh={onRefresh}
                                />
                            ) : (
                                <ApprovalsScreen
                                    key="approvals"
                                    //   refreshing={refreshing}
                                    //   onRefresh={onRefresh}
                                />
                            )}
                        </View>
                    </Animated.ScrollView>

                    {/* Floating Action Button with Animated Opacity */}
                    <Animated.View style={[styles.fab, {opacity: fabOpacity}]}>
                        <TouchableOpacity
                            style={styles.fabButton}
                            onPress={() => navigation.push('ApplyForLeave')}
                            activeOpacity={0.7}>
                            <Text style={styles.fabIcon}>+</Text>
                        </TouchableOpacity>
                    </Animated.View>
                </>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    loader: {marginTop: hp(5)},
    brokerButtonText: {
        fontSize: isTab() ? wp(3) : wp(4.5),
        fontWeight: 'bold',
    },
    customStyle: {
        paddingVertical: isTab() ? hp(1.3) : hp(1.5),
    },
    tabBar: {
        width: wp(90),
        backgroundColor: Colors.PRIMARY,
        borderRadius: wp(3),
        // fontSize: wp(8),
    },
    indicator: {
        backgroundColor: Colors.WHITE,
        height: wp(1.5),
    },
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollViewStyle: {
        flexGrow: 1,
        paddingHorizontal: wp(4),
        marginBottom: hp(2),
        // paddingBottom: hp(4),
        // backgroundColor: 'yellow',
    },
    mainCircleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginVertical: hp(1.5),
    },
    circleContent: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    balanceNumber: {
        fontSize: 50,
        fontWeight: 'bold',
        color: '#333',
    },
    balanceText: {
        fontSize: 16,
        color: '#888',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: hp(1),
    },
    statItem: {
        alignItems: 'center',
    },
    statDot: {
        width: wp(2.5),
        height: wp(2.5),
        borderRadius: wp(10),
        backgroundColor: Colors.LIGHT_GREY,
        marginBottom: hp(1),
        marginRight: wp(2),
    },
    statLabel: {
        fontSize: 14,
        color: Colors.GREY,
        marginBottom: 5,
        fontWeight: 'bold',
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
    leaveTypesContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 20,
    },
    smallCircleContainer: {
        alignItems: 'center',
    },
    smallCircleValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    smallCircleTitle: {
        fontSize: 12,
        color: '#888',
        marginTop: 5,
        textAlign: 'center',
    },
    activeTab: {
        backgroundColor: Colors.LIGHT_BLUE,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 25,
        flex: 1,
        alignItems: 'center',
        marginRight: 10,
    },
    activeTabText: {
        color: 'white',
        fontWeight: 'bold',
    },
    inactiveTab: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 25,
        flex: 1,
        alignItems: 'center',
    },
    inactiveTabText: {
        color: '#888',
    },
    leaveListContainer: {
        marginBottom: hp(1),
    },
    leaveItem: {
        marginBottom: 10,
    },
    leaveItemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    leaveTypeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    leaveDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 5,
    },
    leaveType: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    approvedStatus: {
        backgroundColor: '#4CAF50',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 15,
    },
    approvedStatusText: {
        color: 'white',
        fontSize: 12,
    },
    requestedStatus: {
        backgroundColor: '#F5F5F5',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 15,
    },
    requestedStatusText: {
        color: '#888',
        fontSize: 12,
    },
    leaveDateRange: {
        fontSize: 14,
        color: '#888',
        marginBottom: 5,
    },
    leaveDate: {
        fontSize: 12,
        color: '#888',
    },
    tabsContainer: {
        // flex: 1,
        paddingTop: hp(1.6),
    },
    fab: {
        position: 'absolute',
        width: wp(16),
        height: wp(16),
        alignItems: 'center',
        justifyContent: 'center',
        top: hp(85),
        right: wp(6),
        backgroundColor: Colors.LIGHT_BLUE,
        borderRadius: wp(10),
        // elevation: 8,
        // shadowColor: '#000',
        // shadowOffset: {
        //     width: 0,
        //     height: 2,
        // },
        // shadowOpacity: 0.25,
        // shadowRadius: 3.84,
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
    },
    fabIcon: {
        fontSize: 24,
        color: 'white',
    },
    fabButton: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    // divider: {
    //     height: 1,
    //     backgroundColor: '#E0E0E0',
    //     // backgroundColor: 'red',
    //     marginVertical: 10,
    // },
});

export default MyLeaveScreen2;
