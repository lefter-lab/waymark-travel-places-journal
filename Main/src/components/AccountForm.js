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
  const action = register ? 'Create account' : 'Sign in';

  async function submit() {
    if (busy) return;
    if (!email.trim() || !password || (register && !name.trim())) {
      setError('Complete the required fields.');
      return;
    }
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
      {register && <AuthField label="Name" value={name} onChangeText={setName} placeholder="Your name" autoComplete="name" />}
      <AuthField label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com"
        autoComplete="email" autoCapitalize="none" keyboardType="email-address" />
      <AuthField label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none"
        autoComplete={register ? 'new-password' : 'current-password'} placeholder={register ? 'At least 8 characters' : 'Enter your password'} />
      {error ? <Text accessibilityRole="alert" style={{ color: '#992B20' }}>{error}</Text> : null}
      <AuthButton title={busy ? 'Please wait…' : action} disabled={busy} onPress={submit} />
      <Link href={register ? '/' : '/register'} style={{ color: '#245A4A', paddingVertical: 16, textAlign: 'center' }}>
        {register ? 'Sign in' : 'Create an account'}
      </Link>
    </AuthLayout>
  );
}
