import {Alert, StyleSheet, Text, View} from 'react-native';
import React, {useEffect, useState} from 'react';
import {Colors} from '../../common/colors';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {dayNames, monthNames} from '../../constants/dayMonth';
import CheckButton from '../buttons/CheckButton';
import TimeRecord from '../TimeRecord';
import {recordTimeIcons} from '../../constants/bottomTabIcons';
import {useMutation} from '@tanstack/react-query';
import {postData, tokenExpiredMsg} from '../../utils/apiHelper';
import {useAuthStore} from '../../store/authStore';
import Geolocation from 'react-native-geolocation-service';
import {useAttendanceStore} from '../../store/attendanceStore';
import {requestLocationPermission} from '../../utils/permission';
import Toast from 'react-native-toast-message';
import LogOutModal from '../modal/LogOutModal';

export type CheckTime = {
    showTime: string;
    exactTime: number;
};

export default function ClockCard() {
    // GLOBAL STATES ------------------------->
    const {token, deviceId, userData, logout} = useAuthStore();
    const {checkInTime, setCheckInTime, checkOutTime, setCheckOutTime, totalTime, setTotalTime} = useAttendanceStore();

    // LOCAL STATES ------------------------->
    const [currentTime, setCurrentTime] = useState(new Date());
    const [diffTime, setDiffTime] = useState<string | null>(null);
    const [isModalVisible, setModalVisible] = useState(false);

    // console.log(userData);

    const formattedTime = currentTime.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });

    const formattedDate = `${monthNames[currentTime.getMonth()]} ${currentTime.getDate()}, ${currentTime.getFullYear()} - ${
        dayNames[currentTime.getDay()]
    }`;

    // Mutation for login ------------------------------------->
    const url = 'https://illimitable.in/app/mobile/in-out.json';
    const mutation = useMutation({
        mutationFn: async () => {
            const hasPermission = await requestLocationPermission();
            if (!hasPermission) {
                Toast.show({
                    type: 'error',
                    text1: 'Location permission denied',
                    visibilityTime: 4000,
                });
                // Toast.show('Location permission denied', Toast.LONG);
                return;
            }

            return new Promise((resolve, reject) => {
                let watchId: any;
                let timeoutId: any;
                let bestLocation: any = null;
                let locationUpdates = 0;

                // Start a timeout to stop tracking after 10 seconds
                timeoutId = setTimeout(() => {
                    // console.log('Timeout reached, stopping location updates.');
                    Geolocation.clearWatch(watchId);

                    if (bestLocation) {
                        // console.log(
                        //     'Returning best available location:',
                        //     bestLocation,
                        // );
                        resolve(bestLocation);
                    } else {
                        Toast.show({
                            type: 'error',
                            text1: 'Could not get an accurate location, try again',
                            visibilityTime: 4000,
                        });
                        // Toast.show(
                        //     'Could not get an accurate location, try again',
                        //     Toast.LONG,
                        // );
                        reject(new Error('Timeout: No location received'));
                    }
                }, 10000); // Timeout after 10 seconds

                // Start watching for location updates
                watchId = Geolocation.watchPosition(
                    position => {
                        const {latitude, longitude, accuracy} = position.coords;
                        locationUpdates++;

                        console.log(`Update ${locationUpdates}: Lat ${latitude}, Lng ${longitude}, Accuracy ${accuracy}m`);

                        // Store the best available location
                        if (!bestLocation || accuracy < bestLocation.location.accuracy) {
                            bestLocation = {
                                token: token,
                                // env: 'Development',
                                deviceId: '4d49a0018cd8d36d', // deviceId, // ,
                                location: {latitude, longitude, accuracy},
                            };
                        }

                        // If accuracy is within 5m or received 3 updates, resolve immediately
                        if (accuracy <= 5 || locationUpdates >= 2) {
                            // console.log(
                            //     'Good accuracy or sufficient updates received, stopping location updates.',
                            // );
                            clearTimeout(timeoutId);
                            Geolocation.clearWatch(watchId);
                            resolve(bestLocation);
                        }
                    },
                    error => {
                        console.error('Location error:', error);
                        Toast.show({
                            type: 'error',
                            text1: 'Error getting location',
                            visibilityTime: 4000,
                        });
                        // Toast.show('Error getting location', Toast.LONG);
                        Geolocation.clearWatch(watchId);
                        clearTimeout(timeoutId);
                        reject(error);
                    },
                    {
                        enableHighAccuracy: true,
                        fastestInterval: 2000, //in ms
                        distanceFilter: 0, //in meter
                        interval: 2000,
                    },
                );
            }).then(data => {
                return postData(url, data);
            });
        },
        onSuccess: data => {
            if (data?.tokenExpired === true) {
                tokenExpiredMsg(logout);
            } else if (data?.status === false) {
                Toast.show({
                    type: 'error',
                    text1: data?.msg,
                    visibilityTime: 4000,
                });
                // Toast.show(`${data?.msg}`, Toast.LONG);
            } else {
                Toast.show({
                    type: 'success',
                    text1: data?.msg,
                    visibilityTime: 4000,
                });
                // Toast.show(`${data?.msg}`, Toast.LONG);
                if (!checkInTime) {
                    setCheckInTime({
                        showTime: formattedTime,
                        exactTime: new Date().getTime(),
                    });
                } else {
                    setCheckOutTime({
                        showTime: formattedTime,
                        exactTime: new Date().getTime(),
                    });
                }
            }
        },
        onError: error => {
            // console.log(error);
            Toast.show({
                type: 'error',
                text1: `${error}`,
                visibilityTime: 4000,
            });
            // Toast.show(`${error}`, Toast.LONG);
        },
    });

    // LOCAL FUNCTION ---------------------------->
    const handleCheckButton = () => {
        if (totalTime) {
            Toast.show({
                type: 'warning',
                text1: 'You have already checked out for today',
                visibilityTime: 4000,
            });
            // Toast.show('You have already checked out for today', Toast.SHORT);
            return null;
        }
        mutation.mutate();
    };

    // CONFIRM WARNING ----------------------------------------------------------------------------------------------------
    const handleConfirm = () => {
        toggleModal();
    };

    const toggleModal = () => {
        setModalVisible(!isModalVisible);
    };

    // SIDE EFFECTS --------------------------------->
    // For Clock Function
    useEffect(() => {
        const timerId = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timerId); // Cleanup interval on unmount
    }, []);

    // Calculate the workTime
    useEffect(() => {
        if (checkInTime && !totalTime) {
            const diffMs = currentTime.getTime() - checkInTime.exactTime;

            const hours = Math.floor(diffMs / (1000 * 60 * 60));
            const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

            // Format as HH:MM:SS with leading zeros
            const formattedDiff = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

            setDiffTime(formattedDiff);
        } else {
            setDiffTime(null); // Reset diffTime if no check-in
        }
    }, [checkInTime, currentTime]);

    // // Calculate total hrs
    useEffect(() => {
        if (checkInTime && checkOutTime) {
            const diffTime = checkOutTime?.exactTime - checkInTime?.exactTime;

            const hours = Math.floor(diffTime / (1000 * 60 * 60));
            const minutes = Math.floor((diffTime % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diffTime % (1000 * 60)) / 1000);

            const showtime = `${hours}:${minutes}:${seconds}`;
            // console.log(showtime);

            setTotalTime({showTime: showtime, exactTime: new Date().getTime()});
            setDiffTime(null);
        }
    }, [checkInTime, checkOutTime]);

    return (
        <View style={styles.container}>
            <Text style={styles.clockTime}>{diffTime || formattedTime}</Text>
            <Text style={styles.date}>{formattedDate}</Text>

            <View style={styles.checkButtonContainer}>
                <CheckButton
                    onPress={checkInTime && !totalTime ? handleConfirm : handleCheckButton}
                    title={totalTime ? 'Done' : userData?.loginExists || checkInTime ? 'Check Out' : 'Check In'}
                    isLoading={mutation.status === 'pending'}
                />

                <View style={styles.divider} />

                <View style={styles.recordContainer}>
                    <TimeRecord imgSrc={recordTimeIcons.clockIn} title="Check In" time={checkInTime} />
                    <TimeRecord imgSrc={recordTimeIcons.clockOut} title="Check Out" time={checkOutTime} />
                    <TimeRecord imgSrc={recordTimeIcons.check} title="Total Hrs" time={totalTime} />
                </View>
            </View>

            <LogOutModal isVisible={isModalVisible} toggleModal={toggleModal} handleLogout={handleCheckButton} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.WHITE,
        borderRadius: wp(5),
        width: wp(85),
        alignSelf: 'center',
        paddingVertical: hp(2),
        boxShadow: '0px 8px 8px rgba(0, 0, 0, 0.05)',
    },
    clockTime: {
        fontSize: wp(10),
        fontWeight: '600',
        color: Colors.BLACK,
        textAlign: 'center',
    },
    date: {
        fontSize: wp(4.2),
        fontWeight: '500',
        textAlign: 'center',
        color: Colors.GREY,
    },
    checkButtonContainer: {
        marginTop: hp(3),
    },
    divider: {
        borderWidth: 0.5,
        marginVertical: hp(3),
        borderColor: Colors.GREY,
        marginHorizontal: wp(10),
        borderStyle: 'dashed',
    },
    recordContainer: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
    },
});
