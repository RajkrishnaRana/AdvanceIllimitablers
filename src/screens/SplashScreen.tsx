import {Image, StyleSheet, View} from 'react-native';
import React, {useEffect} from 'react';
import Animated, {
    FadeInDown,
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
} from 'react-native-reanimated';
import LottieView from 'lottie-react-native';
import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

export default function SplashScreen() {
    const imageOffset = useSharedValue(0);
    const textOpacity = useSharedValue(0);

    useEffect(() => {
        // Delay slide animation after FadeInDown
        setTimeout(() => {
            imageOffset.value = withTiming(-wp(33), {duration: 700});
            textOpacity.value = withDelay(200, withTiming(1, {duration: 700}));
        }, 700);
    }, []);

    const imageAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{translateX: imageOffset.value}],
    }));

    const textAnimatedStyle = useAnimatedStyle(() => ({
        opacity: textOpacity.value,
    }));

    return (
        <View style={styles.container}>
            {/* Animated Image */}

            <Animated.View
                entering={FadeInDown.duration(500).springify()}
                style={styles.imgContainer}>
                {/* Animated Image */}
                <Animated.View style={[imageAnimatedStyle]}>
                    <Image
                        source={require('../assets/images/company_logo.png')}
                        style={styles.img}
                    />
                </Animated.View>
            </Animated.View>

            {/* Animated Text */}
            <Animated.View style={[styles.textLogo, textAnimatedStyle]}>
                <Image
                    source={require('../assets/images/logo_blue.png')}
                    style={styles.logoImg}
                />
            </Animated.View>

            <Animated.View
                style={{
                    marginTop: hp(70),
                    height: 200,
                    width: wp(80),
                }}
                entering={FadeInDown.delay(700).springify()}>
                <LottieView
                    style={{flex: 1}}
                    speed={1}
                    source={require('../assets/Lottie/splash.json')}
                    autoPlay
                    loop={false}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
    },
    imgContainer: {
        position: 'absolute',
    },
    img: {
        height: wp(25),
        width: wp(25),
        borderRadius: wp(5),
        // marginBottom: hp(3),
    },
    logoImg: {
        width: wp(60),
        height: hp(9),
    },
    textLogo: {
        position: 'absolute',
        marginLeft: wp(26),
        opacity: 0, // Start hidden
    },
});
