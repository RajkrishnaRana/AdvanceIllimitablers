import {StyleSheet, View} from 'react-native';
import React from 'react';
import {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useLinkBuilder} from '@react-navigation/native';
import {PlatformPressable} from '@react-navigation/elements';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {Colors} from '../common/colors';
import {BlurView} from '@react-native-community/blur';
import LinearGradient from 'react-native-linear-gradient';

export default function CustomTabBar({state, descriptors, navigation}: BottomTabBarProps) {
    const {buildHref} = useLinkBuilder();

    return (
        <View style={styles.container}>
            <BlurView style={styles.blurView} overlayColor="" blurAmount={20} />
            <View style={styles.tabContainer}>
                {state.routes.map((route, index) => {
                    const {options} = descriptors[route.key];

                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name, route.params);
                        }
                    };

                    const icon = options.tabBarIcon?.({
                        focused: isFocused,
                        color: isFocused ? Colors.WHITE : Colors.PRIMARY,
                        size: wp(5), // Adjust the size as needed
                    });

                    return (
                        <PlatformPressable
                            key={index}
                            href={buildHref(route.name, route.params)}
                            accessibilityState={isFocused ? {selected: true} : {}}
                            accessibilityLabel={options.tabBarAccessibilityLabel}
                            testID={options.tabBarButtonTestID}
                            onPress={onPress}>
                            <LinearGradient
                                colors={isFocused ? [Colors.PRIMARY, Colors.LIGHT_BLUE] : ['transparent', 'transparent']}
                                style={styles.tabButton}>
                                {icon}
                            </LinearGradient>
                        </PlatformPressable>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: hp(0), // Adjust this value to set the distance from the bottom
        left: wp(2),
        right: wp(2),
        height: hp(8), // Adjust the height as needed
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255, 0.1)',
        paddingVertical: wp(2),
        borderRadius: wp(10), // Make sure the container has rounded corners
        overflow: 'hidden', // Ensure the blur effect respects the rounded corners
    },
    blurView: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
        borderRadius: wp(10), // Rounded corners for the blur view
    },
    tabContainer: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
    },
    tabButton: {
        padding: wp(3),
        borderRadius: wp(10), // Ensure tab buttons have rounded corners as well
    },
});
