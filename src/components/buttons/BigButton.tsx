import {
    ActivityIndicator,
    StyleProp,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import React, {memo} from 'react';
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {Colors} from '../../common/colors';
import Animated, {FadeIn, FadeOut, FadeInDown} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';

const AnimatedTouchableOpacity =
    Animated.createAnimatedComponent(TouchableOpacity);

interface BigButtonProps {
    onPress: () => void;
    title: string;
    loading?: boolean;
    linearGradientColorArray?: [string, string];
    customStyle?: StyleProp<ViewStyle>;
    customTextStyle?: StyleProp<TextStyle>;
    animationTypeIn?: string;
    animationTypeOut?: string;
}

function BigButton({
    onPress,
    title,
    loading,
    linearGradientColorArray,
    customStyle,
    customTextStyle,
    animationTypeIn,
    animationTypeOut,
}: BigButtonProps) {
    return (
        <AnimatedTouchableOpacity
            entering={FadeIn.duration(300)}
            exiting={FadeOut}
            disabled={loading}
            onPress={onPress}>
            <LinearGradient
                colors={
                    linearGradientColorArray || [
                        Colors.LIGHT_BLUE,
                        Colors.PRIMARY,
                    ]
                }
                style={[styles.loginButton, customStyle]}>
                {loading ? (
                    <ActivityIndicator color={Colors.WHITE} />
                ) : (
                    <Text
                        style={[
                            {
                                color: Colors.WHITE,
                                fontSize: wp(5),
                                fontWeight: '700',
                            },
                            customTextStyle,
                        ]}>
                        {title}
                    </Text>
                )}
            </LinearGradient>
        </AnimatedTouchableOpacity>
    );
}

const styles = StyleSheet.create({
    loginButton: {
        backgroundColor: Colors.PRIMARY,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: wp(10),
        marginTop: hp(7),
        width: wp(80),
        height: hp(7),
        alignSelf: 'center',
    },
});

export default memo(BigButton);
