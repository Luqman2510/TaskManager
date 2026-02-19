import React, { useState, useRef } from 'react'
import { HiOutlineTrash, HiOutlineCloudArrowUp } from "react-icons/hi2";
import { LuPaperclip, LuDownload, LuEye } from "react-icons/lu";
import FileUploadService from '../../services/fileUploadService';
import toast from 'react-hot-toast';

const AddAttachmentsInput = ({attachments, setAttachments}) => {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Handle file selection
  const handleFileSelect = async (files) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    const uploadPromises = [];

    for (let file of files) {
      try {
        // Validate file
        FileUploadService.validateFile(file);

        // Upload file
        const uploadPromise = FileUploadService.uploadFile(file);
        uploadPromises.push(uploadPromise);
      } catch (error) {
        toast.error(`${file.name}: ${error.message}`);
      }
    }

    try {
      const uploadedFiles = await Promise.all(uploadPromises);
      setAttachments([...attachments, ...uploadedFiles]);
      toast.success(`${uploadedFiles.length} file(s) uploaded successfully!`);
    } catch (error) {
      toast.error('Some files failed to upload');
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  // Handle file input change
  const handleInputChange = (e) => {
    handleFileSelect(Array.from(e.target.files));
  };

  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(Array.from(e.dataTransfer.files));
    }
  };

  // Handle file deletion
  const handleDeleteFile = async (index) => {
    const fileToDelete = attachments[index];

    try {
      // If it's a Firebase file, delete from storage
      if (fileToDelete.fileName) {
        await FileUploadService.deleteFile(fileToDelete.fileName);
      }

      // Remove from attachments array
      const updatedAttachments = attachments.filter((_, idx) => idx !== index);
      setAttachments(updatedAttachments);
      toast.success('File deleted successfully');
    } catch (error) {
      toast.error('Failed to delete file');
      console.error('Delete error:', error);
    }
  };

  return (
    <div>
      {/* Display uploaded files */}
      {attachments.map((file, index) => (
        <div
          key={index}
          className="flex items-center justify-between bg-orange-50 border border-orange-200 px-4 py-3 rounded-lg mb-3 mt-2 hover:bg-orange-100 transition-colors duration-200"
        >
          <div className="flex items-center gap-3 flex-1">
            <span className="text-2xl">
              {FileUploadService.getFileIcon(file.type || 'application/octet-stream')}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-orange-800 truncate">
                {file.name || file}
              </p>
              {file.size && (
                <p className="text-xs text-orange-600">
                  {FileUploadService.formatFileSize(file.size)}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View/Download button */}
            {file.url && (
              <>
                <button
                  onClick={() => window.open(file.url, '_blank')}
                  className="p-1.5 text-orange-600 hover:text-orange-800 hover:bg-orange-200 rounded transition-colors duration-200"
                  title="View file"
                >
                  <LuEye className="text-sm" />
                </button>
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = file.url;
                    link.download = file.name;
                    link.click();
                  }}
                  className="p-1.5 text-orange-600 hover:text-orange-800 hover:bg-orange-200 rounded transition-colors duration-200"
                  title="Download file"
                >
                  <LuDownload className="text-sm" />
                </button>
              </>
            )}

            {/* Delete button */}
            <button
              onClick={() => handleDeleteFile(index)}
              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-100 rounded transition-colors duration-200"
              title="Delete file"
            >
              <HiOutlineTrash className="text-sm" />
            </button>
          </div>
        </div>
      ))}

      {/* File upload area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 ${
          dragActive
            ? 'border-orange-400 bg-orange-50'
            : 'border-orange-300 hover:border-orange-400 hover:bg-orange-50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar,.mp4,.avi,.mov,.mp3,.wav"
        />

        <div className="flex flex-col items-center gap-3">
          <HiOutlineCloudArrowUp className="text-4xl text-orange-400" />

          {uploading ? (
            <div className="text-orange-600">
              <p className="text-sm font-medium">Uploading files...</p>
              <div className="w-32 h-2 bg-orange-200 rounded-full mt-2">
                <div className="h-full bg-orange-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          ) : (
            <>
              <div>
                <p className="text-sm font-medium text-orange-800">
                  Drop files here or click to browse
                </p>
                <p className="text-xs text-orange-600 mt-1">
                  Supports: Images, PDFs, Word, Excel, PowerPoint, Videos, Audio (Max 10MB)
                </p>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 transition-colors duration-200"
              >
                <LuPaperclip className="text-sm" />
                Choose Files
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default AddAttachmentsInput