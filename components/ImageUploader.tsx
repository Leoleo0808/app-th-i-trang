import React, { useRef, useState } from 'react';

interface ImageUploaderProps {
  label: string;
  image: File | null;
  onImageChange: (file: File | null) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ label, image, onImageChange }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageChange(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onImageChange(null);
    setPreview(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-gray-300">{label}</label>
      <div 
        onClick={() => inputRef.current?.click()}
        className={`
          relative flex items-center justify-center w-full aspect-[3/4] 
          border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 overflow-hidden
          ${image ? 'border-purple-500 bg-gray-800' : 'border-gray-600 hover:border-purple-400 hover:bg-gray-800/50 bg-gray-900'}
        `}
      >
        <input 
          type="file" 
          ref={inputRef}
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />
        
        {preview ? (
          <>
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
              <button 
                onClick={handleRemove}
                className="bg-red-500/80 hover:bg-red-600 text-white px-3 py-1 rounded-full text-xs backdrop-blur-sm"
              >
                Xóa ảnh
              </button>
            </div>
          </>
        ) : (
          <div className="text-center p-4">
            <svg className="mx-auto h-10 w-10 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-xs text-gray-400">Nhấn để tải ảnh lên</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;