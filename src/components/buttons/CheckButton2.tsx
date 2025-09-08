import React, {useEffect} from 'react';
import {ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import {Colors} from '../../common/colors';
import {heightPercentageToDP as hp, widthPercentageToDP as wp} from 'react-native-responsive-screen';

interface Props {
    isLoading: boolean;
    title: string;
    onPress: () => void;
    isSecretMode: boolean;
    secretModeFunction: () => void;
}

export default function CheckButton2({isLoading, title, onPress, isSecretMode, secretModeFunction}: Props) {
    /* ---- layer drivers ---- */
    const oldBtn = useSharedValue(isSecretMode ? 0 : 1); // 1 = visible
    const newBtn = useSharedValue(isSecretMode ? 1 : 0); // 1 = visible
    const rotation = useSharedValue(0);
    const scale = useSharedValue(1);

    useEffect(() => {
        if (isSecretMode) {
            // explode old
            oldBtn.value = withTiming(0, {duration: 500});
            rotation.value = withTiming(720, {duration: 500});
            // implode new
            newBtn.value = withSequence(withTiming(1.2, {duration: 500}), withSpring(1, {damping: 10, stiffness: 500}));
        } else {
            // reverse
            oldBtn.value = withSequence(withTiming(1.2, {duration: 500}), withSpring(1, {damping: 10, stiffness: 500}));
            newBtn.value = withTiming(0, {duration: 500});
            rotation.value = 0;
        }
    }, [isSecretMode, oldBtn, newBtn, rotation]);

    /* ---- animated styles ---- */
    const oldStyle = useAnimatedStyle(() => ({
        opacity: oldBtn.value,
        transform: [{scale: oldBtn.value}, {rotateZ: `${rotation.value}deg`}],
    }));

    const newStyle = useAnimatedStyle(() => ({
        opacity: newBtn.value,
        transform: [{scale: newBtn.value}],
    }));

    /* ---- palettes ---- */
    const normalColors =
        title === 'Done'
            ? [Colors.LIGHTGREEN, Colors.GREEN]
            : title === 'Check Out'
            ? [Colors.PURPLE, Colors.PINK]
            : [Colors.LIGHT_BLUE, Colors.PRIMARY];

    const secretColors = ['#ff4757', '#c44569'];

    return (
        <View style={{width: wp(40), aspectRatio: 1, alignSelf: 'center', overflow: 'visible'}}>
            {/* NORMAL BUTTON (fades / explodes away) */}
            <Animated.View style={[StyleSheet.absoluteFill, oldStyle]}>
                <TouchableOpacity style={styles.button} disabled={isLoading || isSecretMode} onPress={onPress}>
                    <LinearGradient colors={normalColors} style={styles.fill}>
                        {isLoading ? (
                            <ActivityIndicator color={Colors.WHITE} size="large" />
                        ) : (
                            <>
                                <Image
                                    source={
                                        title === 'Done' ? require('../../assets/icons/check.png') : require('../../assets/icons/touch-screen.png')
                                    }
                                    style={styles.img}
                                />
                                {title !== 'Done' && <Text style={styles.imgTxt}>{title}</Text>}
                            </>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>

            {/* SECRET BUTTON (fades / implodes in) */}
            <Animated.View style={[StyleSheet.absoluteFill, newStyle]}>
                <TouchableOpacity style={styles.button} disabled={isLoading || !isSecretMode} onPress={secretModeFunction}>
                    <LinearGradient colors={secretColors} style={styles.fill}>
                        {isLoading ? (
                            <ActivityIndicator color={Colors.WHITE} size="large" />
                        ) : (
                            <>
                                <Image source={require('../../assets/icons/danger.png')} style={styles.img} />
                                <Text style={styles.imgTxt}>SECRET</Text>
                            </>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    outer: {width: wp(40), alignSelf: 'center'},
    button: {
        height: wp(40),
        width: wp(40),
        borderRadius: wp(20),
        overflow: 'hidden',
    },
    fill: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    img: {
        width: wp(20),
        height: wp(20),
        tintColor: Colors.WHITE,
    },
    imgTxt: {
        marginTop: hp(1),
        color: Colors.WHITE,
        fontSize: wp(4),
        fontWeight: 'bold',
    },
});
