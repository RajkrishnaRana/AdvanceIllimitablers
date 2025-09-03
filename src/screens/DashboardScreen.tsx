import {ScrollView, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {Colors} from '../common/colors';
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import ProfileImage from '../components/ProfileImage';
import ClockCard from '../components/cards/ClockCard';
import LinearGradient from 'react-native-linear-gradient';
import {useAuthStore} from '../store/authStore';

export default function DashboardScreen() {
    // const deviceId = useAuthStore(s => s.deviceId);

    return (
        <ScrollView style={{flexGrow: 1, backgroundColor: Colors.WHITE}}>
            <LinearGradient
                colors={[Colors.PRIMARY, Colors.PRIMARY, Colors.WHITE]}
                style={styles.headerContainer}>
                <ProfileImage />
            </LinearGradient>

            <View style={{marginTop: hp(-13)}}>
                <ClockCard />
            </View>

            {/* <Text>{deviceId}</Text> */}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        backgroundColor: Colors.PRIMARY,
        height: hp(30),
    },
});
