import { useState } from 'react';
import { Button, Platform, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

function localDate(date) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-');
}

export default function DateField({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Button title={value || 'Choose date'} onPress={() => setOpen(true)} />
      {open && <DateTimePicker mode="date" value={value ? new Date(value + 'T12:00:00') : new Date()}
        display={Platform.OS === 'ios' ? 'inline' : 'default'}
        onDismiss={() => setOpen(false)}
        onValueChange={(_, date) => { onChange(localDate(date)); setOpen(false); }} />}
      {value ? <Button title="Clear date" onPress={() => onChange('')} /> : null}
    </View>
  );
}
