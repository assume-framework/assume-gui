import { CheckCircleOutlined, Clear, UploadFileOutlined } from '@mui/icons-material';
import AlertSnackbar from '../layout/AlertSnackbar';
import { uploadFile } from '../../api/sendData';
import { type ChangeEvent, useId, useState } from 'react';

// Browsers (notably on Windows) do not always report `text/csv` for .csv files.
const isCsv = (file: File) => file.type === 'text/csv' || file.name.toLowerCase().endsWith('.csv');

interface UploadButtonProps {
  name: string;
  uploaded: boolean;
  tooltip?: string;
  setDocumentID: (value: string) => void;
}

export default function UploadButton({
  name,
  uploaded,
  tooltip,
  setDocumentID,
}: UploadButtonProps) {
  const id = useId();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    // Reset the input so that selecting the same file again still triggers a change event.
    e.target.value = '';
    if (!selected) return;
    if (!isCsv(selected)) {
      setError('Not a CSV file');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const documentId = await uploadFile(selected);
      setDocumentID(documentId);
    } catch (err) {
      setError('Error uploading file');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  let color = 'bg-gray-50';
  if (uploading) color = 'bg-green-50';
  else if (uploaded) color = 'bg-green-200';

  return (
    <div className={'px-2 flex flex-grow border rounded-xl ' + color}>
      <label className="flex py-2 flex-grow" title={tooltip} htmlFor={id}>
        {uploaded ? <CheckCircleOutlined /> : <UploadFileOutlined />}
        <div className="pl-3">{uploading ? 'Uploading…' : name}</div>
      </label>
      <input
        title={tooltip}
        className="hidden"
        accept=".csv,text/csv"
        id={id}
        type="file"
        disabled={uploading}
        onChange={upload}
      />
      {uploaded && !uploading && (
        <div className="ml-auto pr-3 py-2">
          <button type="button" className="cursor-pointer" onClick={() => setDocumentID('')}>
            <Clear />
          </button>
        </div>
      )}
      <AlertSnackbar alert={{ message: error, severity: 'error' }} onClose={() => setError('')} />
    </div>
  );
}
