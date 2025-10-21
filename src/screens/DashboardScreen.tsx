import {Modal, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import {Colors} from '../common/colors';
import {heightPercentageToDP as hp, widthPercentageToDP as wp} from 'react-native-responsive-screen';
import ProfileImage from '../components/ProfileImage';
import ClockCard from '../components/cards/ClockCard';
import LinearGradient from 'react-native-linear-gradient';
import AttendanceStatusCard from '../components/cards/AttendanceStatusCard';
import {useDashboard} from '../hooks/useDashboard';
import {SkaletonView} from 'react-native-skaleton-kit';
import {useNavigation} from '../hooks/useNavigation';
import EventCard from '../components/cards/EventCard';
import {BirthdayCheer} from '../components/BirthdayCheer';

export default function DashboardScreen() {
    const navigation = useNavigation();
    const {isLoading, attendanceSummary, data, eventLoading, cheerRef, isCheering} = useDashboard();

    return (
        <>
            <View style={{height: StatusBar.currentHeight, backgroundColor: Colors.PRIMARY}} />
            <ScrollView contentContainerStyle={styles.contentContainerStyle} showsVerticalScrollIndicator={false}>
                <LinearGradient colors={[Colors.PRIMARY, Colors.PRIMARY, Colors.WHITE]} style={styles.headerContainer}>
                    <ProfileImage />
                </LinearGradient>

                <View style={{marginTop: hp(-13)}}>
                    <ClockCard />
                </View>

                {/* This month attendance summary */}
                <View style={styles.attendanceContainer}>
                    <View style={{marginBottom: hp(3)}}>
                        <Text style={styles.headerText}>Attendance</Text>
                        <Text style={styles.headerDesc}>Current Month</Text>
                    </View>

                    <View style={styles.attendanceCardContainer}>
                        {isLoading ? (
                            <>
                                <SkaletonView viewHeight={hp(9)} viewWidth={wp(39)} style={styles.skeletonAttendanceCard} />
                                <SkaletonView viewHeight={hp(9)} viewWidth={wp(39)} style={styles.skeletonAttendanceCard} />
                            </>
                        ) : (
                            <>
                                <AttendanceStatusCard data={attendanceSummary.noIssue} title="No Issue" />
                                <AttendanceStatusCard data={attendanceSummary.absents} title="Absents" />
                            </>
                        )}
                    </View>
                    <View style={styles.attendanceCardContainer}>
                        {isLoading ? (
                            <>
                                <SkaletonView viewHeight={hp(9)} viewWidth={wp(39)} style={styles.skeletonAttendanceCard} />
                                <SkaletonView viewHeight={hp(9)} viewWidth={wp(39)} style={styles.skeletonAttendanceCard} />
                            </>
                        ) : (
                            <>
                                <AttendanceStatusCard data={attendanceSummary.lateIn} title="Late In" />
                                <AttendanceStatusCard data={attendanceSummary.totalLeaves} title="Total Leaves" />
                            </>
                        )}
                    </View>
                </View>

                {/* Today's Events */}
                {data?.length > 0 && (
                    <View style={styles.attendanceContainer}>
                        <View style={styles.eventHeader}>
                            <Text style={styles.headerText}>Today's Events</Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Announcement')}>
                                <Text style={{fontSize: wp(3.5), color: Colors.PRIMARY}}>View All</Text>
                            </TouchableOpacity>
                        </View>

                        {eventLoading ? (
                            <SkaletonView viewHeight={hp(10)} viewWidth={'auto'} style={styles.skeleton} />
                        ) : (
                            <View style={{marginVertical: hp(3)}}>
                                {data?.map((d: {date: string; name: string; holiday: boolean}, index: number) => (
                                    <EventCard key={index} event={d} />
                                ))}
                            </View>
                        )}
                    </View>
                )}
            </ScrollView>

            {/* Birthday Cheer Modal */}
            <Modal visible={isCheering} transparent>
                <BirthdayCheer ref={cheerRef} name={data?.doc?.events[0]?.name} />
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    contentContainerStyle: {flexGrow: 1, backgroundColor: Colors.WHITE, paddingBottom: hp(10)},
    headerContainer: {
        height: hp(25),
    },
    attendanceContainer: {
        marginHorizontal: wp(9),
        marginTop: hp(4),
    },
    eventHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
    headerText: {
        fontSize: wp(5),
        fontWeight: 'bold',
        color: Colors.BLACK,
    },
    headerDesc: {
        fontSize: wp(3.5),
        color: Colors.GREY,
    },
    attendanceCardContainer: {flexDirection: 'row', justifyContent: 'space-between', marginBottom: hp(2)},
    skeletonAttendanceCard: {
        borderRadius: 10,
    },
    skeleton: {borderRadius: 10, marginVertical: hp(3)},
});
