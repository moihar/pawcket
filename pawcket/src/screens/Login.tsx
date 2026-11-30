import { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, TouchableOpacity } from 'react-native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../config/firebase';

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
        <View style={styles.container}>
        <Text style={styles.title}>Pawcket</Text>

        <Text style={styles.subtitle}>
            {isRegistering ? 'Create an account' : 'Welcome back'}
        </Text>

        <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
        />

        <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
        />

        {isRegistering && (
            <TextInput
                style={styles.input}
                placeholder="Confirm password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                editable={!loading}
            />
        )}

        <Button
            title={
                loading ? 'Please wait...' : isRegistering ? 'Register' : 'Log in'
            }
            onPress={isRegistering ? handleRegister : handleLogin}
            disabled={loading}
        />


        <TouchableOpacity
            style={styles.switchButton}
            disabled={loading}
            onPress={() => {
                setIsRegistering(!isRegistering);
                setPassword('');
                setConfirmPassword('');
            }}
        >
        <Text style={styles.switchText}>
            {isRegistering ? 'Already have an account? Log in' : "Don't have an account? Register"}
        </Text>
        </TouchableOpacity>



        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: '#fff',
        padding: 25,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 30,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        marginBottom: 15,
    },
    switchButton: {
        marginTop: 20,
        padding: 10,
    },
    switchText: {
        fontSize: 14,
        textAlign: 'center',
        color: '#666',
    },
});
