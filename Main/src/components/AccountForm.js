import { useState } from 'react';
import { Link } from 'expo-router';
import { Text } from 'react-native';
import AuthLayout from './AuthLayout';
import AuthField from './AuthField';
import AuthButton from './AuthButton';
import { useAuth } from '../context/AuthContext';

export default function AccountForm({ register = false }) {
  const { authenticate } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const action = register ? 'Create account' : 'Sign in';
  const errors = {
    name: register && !name.trim() ? 'Enter your name.' : '',
    email: !email.trim() ? 'Enter your email.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 'Enter a valid email address.' : '',
    password: !password ? 'Enter your password.' : register && password.length < 8 ? 'Use at least 8 characters.' : '',
  };

  async function submit() {
    if (busy) return;
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    setBusy(true);
    setError('');
    try {
      await authenticate(register, register ? { name, email, password } : { email, password });
    } catch (failure) {
      setError(failure.message);
    } finally { setBusy(false); }
  }

  return (
    <AuthLayout title={register ? action : 'Welcome back'}
      description={register ? 'Start your personal travel journal.' : 'Sign in to continue your travel journal.'}>
      {register && <AuthField label="Name" value={name} onChangeText={setName} placeholder="Your name" autoComplete="name" error={submitted ? errors.name : ''} />}
      <AuthField label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com"
        autoComplete="email" autoCapitalize="none" keyboardType="email-address" error={submitted ? errors.email : ''} />
      <AuthField label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none"
        autoComplete={register ? 'new-password' : 'current-password'} placeholder={register ? 'At least 8 characters' : 'Enter your password'} error={submitted ? errors.password : ''} />
      {error ? <Text accessibilityRole="alert" style={{ color: '#992B20' }}>{error}</Text> : null}
      <AuthButton title={busy ? 'Please wait…' : action} disabled={busy} onPress={submit} />
      <Link href={register ? '/' : '/register'} style={{ color: '#245A4A', paddingVertical: 16, textAlign: 'center' }}>
        {register ? 'Sign in' : 'Create an account'}
      </Link>
    </AuthLayout>
  );
}
