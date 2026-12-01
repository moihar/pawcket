import { useState } from 'react';
import { View, Image, Text, TextInput, Button, Alert, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../config/firebase';
import { Colors } from '../theme/Colors';
import { Spacing } from '../theme/Spacing';
import { Radius } from '../theme/Radius';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState('');

    async function handleLogin() {
        if (!email.trim() || !password) {
            Alert.alert('Please enter your email and password.');
            return;
        }

        setLoading(true);

        try {
            await signInWithEmailAndPassword(
                auth,
                email.trim(),
                password
            );
        } catch (error) {
            console.error('Login error:', error);

            Alert.alert(
                'Login failed',
                'Please check your email and password.'
            );
        } finally {
            setLoading(false);
        }
    }


    async function handleRegister() {
        if (!email.trim() || !password || !confirmPassword) {
            Alert.alert('Please fill in all fields.');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Password must be at least 6 characters.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            await createUserWithEmailAndPassword( auth, email.trim(), password );
        } catch (error) {
            console.error('Registration error:', error);

            Alert.alert(
                'Registration failed',
                'Please check your email and password or try another email address.'
            );
        } finally {
            setLoading(false);
        }
    }


    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.brandSection}>
                    <View style={styles.portraitFrame}>
                        <Image
                            source={require('../../assets/icon.png')}
                            style={styles.catPortrait}
                            resizeMode="cover"
                        />
                    </View>
                    <Text style={styles.appName}>Pawcket</Text>
                </View>

                <View style={styles.form}>
                    <Text style={styles.title}>
                        {isRegistering
                            ? 'Begin your journey'
                            : 'Welcome back'}
                    </Text>

                    <Text style={styles.subtitle}>
                        {isRegistering
                            ? 'Start collecting your little encounters.'
                            : 'Continue your cat collecting journey.'}
                    </Text>

                    <Text style={styles.inputLabel}>Email</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Email address"
                        placeholderTextColor={Colors.warmGray}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!loading}
                    />

                    <Text style={styles.inputLabel}>Password</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor={Colors.warmGray}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        editable={!loading}
                    />

                    {isRegistering && (
                        <>
                            <Text style={styles.inputLabel}>Confirm password</Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Confirm password"
                                placeholderTextColor={Colors.warmGray}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry
                                editable={!loading}
                            />
                        </>
                    )}

                    <TouchableOpacity
                        style={[
                            styles.primaryButton,
                            loading && styles.disabledButton,
                        ]}
                        onPress={
                            isRegistering
                            ? handleRegister
                            : handleLogin
                        }
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator
                                color={Colors.espresso}
                            />
                        ) : (
                            <Text style={styles.primaryButtonText}>
                            {isRegistering
                                ? 'Create account'
                                : 'Log in'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.switchSection}>
                        <Text style={styles.switchText}>
                            {isRegistering
                            ? 'Already have an account?'
                            : 'Do not have an account yet?'}
                        </Text>

                        <TouchableOpacity
                            disabled={loading}
                            onPress={() => {
                                setIsRegistering(!isRegistering);
                                setPassword('');
                                setConfirmPassword('');
                            }}
                        >
                            <Text style={styles.switchLink}>
                                {isRegistering
                                    ? 'Log in'
                                    : 'Create an account'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
        );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.cream,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: Spacing.xxl,
        paddingVertical: Spacing.section,
    },
    brandSection: {
        alignItems: 'center',
        marginBottom: Spacing.xxl,
    },
    appName: {
        fontSize: 36,
        fontWeight: 'bold',
        color: Colors.espresso,
        marginTop: Spacing.lg,
    },
    form: {
        width: '100%',
        maxWidth: 420,
        alignSelf: 'center',
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: Colors.espresso,
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: 14,
        color: Colors.espresso,
        marginBottom: Spacing.xxl,
        lineHeight: 21,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: Colors.espresso,
        marginBottom: Spacing.sm,
    },
    input: {
        backgroundColor: Colors.cream,
        borderWidth: 1,
        borderColor: Colors.cocoaBeige,
        borderRadius: Radius.md,
        padding: Spacing.lg,
        fontSize: 16,
        color: Colors.espresso,
        marginBottom: Spacing.lg,
    },
    primaryButton: {
        backgroundColor: Colors.vanilla,
        borderRadius: Radius.lg,
        padding: Spacing.lg,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 52,
        marginTop: Spacing.sm,
    },
    primaryButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.espresso,
    },
    disabledButton: {
        opacity: 0.6,
    },
    switchSection: {
        alignItems: 'center',
        marginTop: Spacing.xxl,
        gap: Spacing.sm,
    },
    switchText: {
        fontSize: 14,
        color: Colors.espresso,
        textAlign: 'center',
    },
    switchLink: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.espresso,
        textDecorationLine: 'underline',
        paddingVertical: Spacing.xs,
    },
    portraitFrame: {
        padding: Spacing.xs,
        backgroundColor: Colors.vanilla,
        borderRadius: Radius.round,
    },
    catPortrait: {
        width: 200,
        height: 200,
        borderRadius: Radius.round,
    },
});