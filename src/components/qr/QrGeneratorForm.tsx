import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { QrType, QrTypeLabels } from '../../types';

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  qrType: z.coerce.number(),
  isEncrypted: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

interface QrGeneratorFormProps {
  onSubmit: (title: string, description: string, qrType: QrType, payloadJson: string, isEncrypted: boolean) => Promise<void>;
  isLoading: boolean;
  defaultValues?: Partial<FormData & { payloadJson: string }>;
}

export function QrGeneratorForm({ onSubmit, isLoading, defaultValues }: QrGeneratorFormProps) {
  const [qrType, setQrType] = useState<QrType>(defaultValues?.qrType ?? QrType.Text);
  const [payloadFields, setPayloadFields] = useState<Record<string, string>>({});

  const { register, handleSubmit, setValue, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { qrType: QrType.Text, isEncrypted: false, ...defaultValues },
  });

  const selectedType = watch('qrType');

  const buildPayload = (): string => {
    switch (Number(selectedType)) {
      case QrType.Text: return JSON.stringify({ type: 'text', value: payloadFields.value || '' });
      case QrType.Url: return JSON.stringify({ type: 'url', value: payloadFields.value || '' });
      case QrType.Phone: return JSON.stringify({ type: 'phone', value: payloadFields.value || '' });
      case QrType.Email: return JSON.stringify({ type: 'email', value: payloadFields.value || '', subject: payloadFields.subject, body: payloadFields.body });
      case QrType.Contact: return JSON.stringify({ type: 'contact', name: payloadFields.name || '', phone: payloadFields.phone, email: payloadFields.email, company: payloadFields.company, website: payloadFields.website });
      case QrType.Wifi: return JSON.stringify({ type: 'wifi', ssid: payloadFields.ssid || '', password: payloadFields.password || '', security: payloadFields.security || 'WPA' });
      case QrType.Image: return JSON.stringify({ type: 'image', value: payloadFields.value || '', alt: payloadFields.alt });
      case QrType.Social: return JSON.stringify({ type: 'social', platform: payloadFields.platform || '', url: payloadFields.url || '', username: payloadFields.username });
      case QrType.CustomJson: return payloadFields.json || '{}';
      case QrType.MultiContent: {
        try { return payloadFields.json || JSON.stringify({ type: 'multi', title: '', items: [] }); }
        catch { return '{}'; }
      }
      default: return JSON.stringify({ type: 'text', value: payloadFields.value || '' });
    }
  };

  const submit = async (data: FormData) => {
    await onSubmit(data.title, data.description || '', Number(data.qrType) as QrType, buildPayload(), data.isEncrypted ?? false);
  };

  const field = (key: string, label: string, placeholder = '', type = 'text', required = false) => (
    <div>
      <label className="label">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={payloadFields[key] || ''}
        onChange={e => setPayloadFields(p => ({ ...p, [key]: e.target.value }))}
        className="input"
      />
    </div>
  );

  const renderPayloadFields = () => {
    const t = Number(selectedType);
    if (t === QrType.Text) return field('value', 'Text Content', 'Enter your text...', 'text', true);
    if (t === QrType.Url) return field('value', 'URL', 'https://example.com', 'url', true);
    if (t === QrType.Phone) return field('value', 'Phone Number', '+1234567890', 'tel', true);
    if (t === QrType.Image) return (<div className="space-y-3">{field('value', 'Image URL', 'https://...', 'url', true)}{field('alt', 'Alt Text', 'Image description')}</div>);
    if (t === QrType.Email) return (<div className="space-y-3">{field('value', 'Email Address', 'email@example.com', 'email', true)}{field('subject', 'Subject')}{field('body', 'Body')}</div>);
    if (t === QrType.Wifi) return (
      <div className="space-y-3">
        {field('ssid', 'Network Name (SSID)', 'MyWiFi', 'text', true)}
        {field('password', 'Password', '••••••••', 'password', true)}
        <div>
          <label className="label">Security</label>
          <select value={payloadFields.security || 'WPA'} onChange={e => setPayloadFields(p => ({ ...p, security: e.target.value }))} className="input">
            <option value="WPA">WPA/WPA2</option>
            <option value="WEP">WEP</option>
            <option value="nopass">No Password</option>
          </select>
        </div>
      </div>
    );
    if (t === QrType.Contact) return (
      <div className="space-y-3">
        {field('name', 'Full Name', 'John Doe', 'text', true)}
        {field('phone', 'Phone Number', '+1234567890')}
        {field('email', 'Email', 'john@example.com', 'email')}
        {field('company', 'Company')}
        {field('website', 'Website', 'https://')}
      </div>
    );
    if (t === QrType.Social) return (
      <div className="space-y-3">
        {field('platform', 'Platform', 'Instagram, Twitter, LinkedIn...', 'text', true)}
        {field('username', 'Username', '@username')}
        {field('url', 'Profile URL', 'https://...', 'url', true)}
      </div>
    );
    return (
      <div>
        <label className="label">JSON Payload<span className="text-red-500 ml-1">*</span></label>
        <textarea
          rows={8}
          placeholder={'{\n  "type": "custom",\n  "key": "value"\n}'}
          value={payloadFields.json || ''}
          onChange={e => setPayloadFields(p => ({ ...p, json: e.target.value }))}
          className="input font-mono text-sm"
        />
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Title <span className="text-red-500">*</span></label>
          <input {...register('title')} className="input" placeholder="My QR Code" />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
        </div>
        <div>
          <label className="label">QR Type <span className="text-red-500">*</span></label>
          <select {...register('qrType')} onChange={e => { const v = Number(e.target.value); setValue('qrType', v); setQrType(v as QrType); }} className="input">
            {Object.entries(QrTypeLabels).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label">Description</label>
        <input {...register('description')} className="input" placeholder="Optional description..." />
      </div>

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-3">
        <h3 className="font-medium text-gray-900 dark:text-white text-sm">Payload Content</h3>
        {renderPayloadFields()}
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input type="checkbox" {...register('isEncrypted')} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
        <div>
          <span className="text-sm font-medium text-gray-900 dark:text-white">Encrypt payload</span>
          <p className="text-xs text-gray-500">QR contents will be AES-encrypted</p>
        </div>
      </label>

      <button type="submit" disabled={isLoading} className="btn-primary w-full">
        {isLoading ? 'Generating...' : 'Generate QR Code'}
      </button>
    </form>
  );
}
