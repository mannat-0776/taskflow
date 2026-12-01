import React, { useState } from "react";
import { Download, FileText, Search, Trash2, Upload, X } from "lucide-react";
import { TaskFile } from "../types/modules";
import { getStoredFiles, saveStoredFiles } from "../utils/moduleStorage";
import { Task } from "../types/task";

interface FilesViewProps {
  tasks: Task[];
}

export const FilesView: React.FC<FilesViewProps> = ({ tasks }) => {
  const [files, setFiles] = useState<TaskFile[]>(() => getStoredFiles());
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [selectedFileForPreview, setSelectedFileForPreview] = useState<TaskFile | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const allowedExtensions = ["csv", "xlsx", "xls", "pdf", "docx", "txt", "png", "jpg", "jpeg"];

  const handleFilesUpload = (fileList: FileList | File[]) => {
    const newFiles: TaskFile[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      if (!allowedExtensions.includes(ext)) {
        setErrorMessage(`Unsupported file format (.${ext}). Allowed: CSV, XLSX, PDF, DOCX, TXT, PNG, JPG.`);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrorMessage(`File "${file.name}" exceeds the 10MB size limit.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        const newTaskFile: TaskFile = {
          id: `file-${Date.now()}-${i}`,
          name: file.name,
          size: file.size,
          type: file.type || `application/${ext}`,
          uploadedAt: new Date().toISOString(),
          dataUrl: content,
          contentSnippet: ext === "csv" || ext === "txt" ? content.slice(0, 1000) : undefined,
        };
        const updated = [newTaskFile, ...getStoredFiles()];
        saveStoredFiles(updated);
        setFiles(updated);
      };
      if (ext === "csv" || ext === "txt") {
        reader.readAsText(file);
      } else {
        reader.readAsDataURL(file);
      }
    }
    setErrorMessage(null);
  };

  const handleDeleteFile = (id: string) => {
    if (window.confirm("Are you sure you want to delete this file?")) {
      const updated = files.filter((f) => f.id !== id);
      saveStoredFiles(updated);
      setFiles(updated);
      if (selectedFileForPreview?.id === id) {
        setSelectedFileForPreview(null);
      }
    }
  };

  const handleAssociateTask = (fileId: string, taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    const updated = files.map((f) =>
      f.id === fileId ? { ...f, taskId: task ? task.id : undefined, taskTitle: task ? task.title : undefined } : f
    );
    saveStoredFiles(updated);
    setFiles(updated);
  };

  const filteredFiles = files.filter((f) => {
    if (searchQuery.trim() && !f.name.toLowerCase().includes(searchQuery.trim().toLowerCase())) {
      return false;
    }
    if (filterType !== "all" && !f.name.toLowerCase().endsWith(filterType)) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">File Management & Attachments</h2>
          <p className="text-xs text-slate-500">Upload, preview, and associate documents, spreadsheets, and media with your tasks.</p>
        </div>
        <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-blue-700 shadow-xs">
          <Upload className="h-4 w-4" />
          <span>Upload Files</span>
          <input
            type="file"
            multiple
            accept=".csv,.xlsx,.xls,.pdf,.docx,.txt,.png,.jpg,.jpeg"
            onChange={(e) => e.target.files && handleFilesUpload(e.target.files)}
            className="hidden"
          />
        </label>
      </div>

      {errorMessage && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-xs text-red-900 flex items-center justify-between">
          <span>{errorMessage}</span>
          <button type="button" onClick={() => setErrorMessage(null)}><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Drag and Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files) {
            handleFilesUpload(e.dataTransfer.files);
          }
        }}
        className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
          dragOver ? "border-blue-600 bg-blue-50/50" : "border-slate-300 bg-white hover:border-slate-400"
        }`}
      >
        <Upload className="mx-auto h-8 w-8 text-slate-400" />
        <h3 className="mt-2 text-sm font-semibold text-slate-900">Drag and drop files here</h3>
        <p className="mt-1 text-xs text-slate-500">Support for CSV, XLSX, PDF, DOCX, TXT, PNG, JPG (Max 10MB)</p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
          >
            <option value="all">All File Types</option>
            <option value="csv">CSV Spreadsheets</option>
            <option value="txt">Text Files</option>
            <option value="pdf">PDF Documents</option>
            <option value="png">PNG Images</option>
            <option value="jpg">JPG Images</option>
          </select>
        </div>
      </div>

      {/* Files List / Grid */}
      {filteredFiles.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <FileText className="mx-auto h-8 w-8 text-slate-400" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900">No files uploaded yet</h3>
          <p className="mt-1 text-xs text-slate-500">Upload your documents or CSV spreadsheets to get started.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="divide-y divide-slate-200">
            {filteredFiles.map((file) => (
              <div key={file.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">{file.name}</h3>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-600 uppercase">
                        {file.name.split(".").pop()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 font-mono">
                      <span>{(file.size / 1024).toFixed(1)} KB</span>
                      <span>·</span>
                      <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                      {file.taskTitle && (
                        <>
                          <span>·</span>
                          <span className="text-blue-600 font-medium">Task: {file.taskTitle}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={file.taskId || ""}
                    onChange={(e) => handleAssociateTask(file.id, e.target.value)}
                    aria-label={`Associate file ${file.name} with a task`}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
                  >
                    <option value="">Associate with task...</option>
                    {tasks.map((t) => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setSelectedFileForPreview(file)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Preview
                  </button>

                  {file.dataUrl && (
                    <a
                      href={file.dataUrl}
                      download={file.name}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      title="Download file"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteFile(file.id)}
                    aria-label={`Delete file ${file.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* File Preview Modal */}
      {selectedFileForPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="preview-modal-title">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setSelectedFileForPreview(null)} aria-hidden="true" />
          <div className="relative z-10 w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 id="preview-modal-title" className="font-display text-base font-semibold text-slate-900 truncate">
                Preview: {selectedFileForPreview.name}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedFileForPreview(null)}
                aria-label="Close preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {selectedFileForPreview.name.match(/\.(png|jpg|jpeg)$/i) && selectedFileForPreview.dataUrl ? (
                <img src={selectedFileForPreview.dataUrl} alt={selectedFileForPreview.name} className="mx-auto rounded-lg max-h-[50vh] object-contain" />
              ) : selectedFileForPreview.contentSnippet ? (
                <pre className="rounded-lg bg-slate-900 p-4 font-mono text-xs text-slate-100 overflow-x-auto whitespace-pre-wrap">
                  {selectedFileForPreview.contentSnippet}
                </pre>
              ) : (
                <div className="py-12 text-center text-sm text-slate-500">
                  Preview not available for this file format. You can download the file directly.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
