import {ScrollView, StyleSheet, Text, View, Image} from 'react-native';
import React from 'react';
import {Colors} from '../common/colors';
import {getUniqueId} from 'react-native-device-info';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import TextField from '../components/TextField';
import {Controller, useForm} from 'react-hook-form';
import {z} from 'zod';
import {zodResolver} from '@hookform/resolvers/zod';
import BigButton from '../components/buttons/BigButton';
import {useAuthStore} from '../store/authStore';
import {useMutation} from '@tanstack/react-query';
import {postData} from '../utils/apiHelper';
// import Toast from 'react-native-simple-toast';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import {setNotificationDetails} from '../services/notificationServices';

// const doc = {
//     name: 'Rajkrishna Rana',
//     email: 'rajkrishna@illimitable.in',
//     code: 'ICPL0017',
//     token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NzlkYmZhNWI4YjAwYjA4ZDlmNzlmOTAiLCJ2ZXJzaW9uIjoxLCJpYXQiOjE3Mzk4NzkxMTMsImV4cCI6MTczOTkxODcxM30.cdP5tQBwMGZ4pz0K8zwKuVFi24_ggaXUcu-ALfEd6X8',
//     leaveTypes: [
//         {
//             _id: '67a8961c6fb9da44e02ea989',
//             name: 'Sick Leave',
//         },
//         {
//             _id: '67a8962f6fb9da44e02ea98a',
//             name: 'Casual Leave',
//         },
//     ],
//     loginExists: true,
//     logoutExists: true,
//     loginTime: 1739855040000,
//     logoutTime: 1739876516000,
//     duration: {
//         hours: 5,
//         minutes: 57,
//     },
// };

// ZOD VALIDATION SCHEMA  ------------>
const loginSchema = z.object({
    email: z.string().email('Email must be a valid email address'),
    totp: z.string().length(6, {message: 'OTP must be exactly 6 characters long'}),
});
export type LoginDataType = z.infer<typeof loginSchema>;

export default function LoginScreen() {
    // GLOBAL STATES ------------------------->
    const {login, deviceId, setDeviceId, email, setTokens} = useAuthStore();

    // FORM HOOKS ---------------->
    const {
        control,
        handleSubmit,
        setValue,
        formState: {errors},
    } = useForm<LoginDataType>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: email || '',
        },
    });

    // Mutation for login ------------------------------------->
    const url = 'https://illimitable.in/app/mobile/login-internal-app.json';
    const mutation = useMutation({
        mutationFn: async (data: LoginDataType) => {
            try {
                const id = await getUniqueId();
                setDeviceId(id);
                // setDeviceId('4d49a0018cd8d36d');
                console.log({
                    ...data,
                    // deviceId: id,
                    // env: 'Development',
                    deviceId: '4d49a0018cd8d36d',
                });

                // setDeviceId('4d49a0018cd8d36d');
                return postData(url, {
                    ...data,
                    // deviceId: id,
                    deviceId: '4d49a0018cd8d36d',
                });
            } catch (error) {
                // Toast.show(`${error}`, Toast.LONG);
                return Promise.reject(error); // Reject the promise if there's an error
            }
        },
        onSuccess: async data => {
            // console.log(data);
            if (data.status === false) {
                Toast.show({
                    type: 'error',
                    text1: data.msg || 'Something went wrong',
                    visibilityTime: 4000,
                });
                // Toast.show(`${data.msg}`, Toast.LONG);
            } else {
                // Toast.show({
                //     type: 'success',
                //     text1: 'Login successful',
                //     visibilityTime: 4000,
                // });
                // Toast.show('Login successful', Toast.LONG);
                setNotificationDetails(data?.doc?.token);
                login({...data?.doc});
                setTokens(data?.doc?.token);
                console.log(data?.doc);

                // login(doc);
            }
        },
        onError: error => {
            console.log(error);
            Toast.show({
                type: 'error',
                text1: 'Check Your Internet Connection or Something went wrong',
                visibilityTime: 4000,
            });
            // Toast.show(
            //     'Check Your Internet Connection or Something went wrong',
            //     Toast.LONG,
            // );
        },
    });

    // LOCAL FUNCTIONS ------------------->
    const onSubmit = async (data: LoginDataType) => {
        mutation.mutate(data);
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={[Colors.LIGHT_BLUE, Colors.PRIMARY, Colors.PRIMARY]} style={styles.headerContainer}>
                <Image source={require('../assets/images/icpl.png')} style={styles.headerImg} />
            </LinearGradient>

            <ScrollView style={styles.inputContainer} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
                <View style={{marginBottom: hp(4)}}>
                    <Text style={styles.headerText}>Welcome Back</Text>
                    <Text style={styles.headerBodyText}>Login with your email</Text>
                </View>

                <Controller
                    control={control}
                    name="email"
                    render={({field: {onChange, onBlur, value}}) => (
                        <TextField
                            name="email"
                            label="Email"
                            placeholder="Enter your Email"
                            value={value}
                            setValue={setValue}
                            onChangeText={onChange}
                            onBlur={onBlur} // Trigger validation onBlur
                            errorValue={errors.email?.message}
                        />
                    )}
                />

                <View style={{height: hp(2)}} />

                <Controller
                    control={control}
                    name="totp"
                    render={({field: {onChange, onBlur, value}}) => (
                        <TextField
                            name="totp"
                            label="OTP"
                            placeholder="Enter OTP"
                            value={value}
                            setValue={setValue}
                            isNumeric={true}
                            onChangeText={onChange}
                            onBlur={onBlur} // Trigger validation onBlur
                            errorValue={errors.totp?.message}
                        />
                    )}
                />

                <BigButton
                    title="Login"
                    onPress={handleSubmit(onSubmit)}
                    loading={mutation.status === 'pending'}
                    customStyle={{marginBottom: hp(7)}}
                />
                {/* <BigButton
                    title="Login"
                    onPress={() => {
                        Toast.show({
                            type: 'warning',
                            text1: 'File Downloaded Successfully',
                            visibilityTime: 2000,
                        });
                    }}
                    loading={mutation.status === 'pending'}
                    customStyle={{marginBottom: hp(7)}}
                /> */}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerContainer: {
        paddingHorizontal: wp(3),
        height: hp(30),
    },
    headerImg: {
        width: wp(70),
        height: hp(7),
        marginTop: hp(10),
        alignSelf: 'center',
    },
    headerText: {
        color: Colors.PRIMARY,
        fontSize: wp(7),
        fontWeight: 'bold',
        // textAlign: 'center',
    },
    headerBodyText: {
        color: Colors.PRIMARY,
        // textAlign: 'center',
    },
    inputContainer: {
        zIndex: 1,
        paddingHorizontal: wp(5),
        paddingTop: hp(5),
        borderTopRightRadius: wp(7), // Apply borderRadius
        borderTopLeftRadius: wp(7),
        marginTop: -hp(6),
        backgroundColor: Colors.WHITE,
        paddingBottom: hp(10),
    },
});
