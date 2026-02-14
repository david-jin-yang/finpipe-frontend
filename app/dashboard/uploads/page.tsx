"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { GlassCard, GlassButton } from "@/components/ui/glass";
import { formatDateTime, cn } from "@/lib/utils";
import { Upload, FileText, CheckCircle2, XCircle, Loader2, Trash2 } from "lucide-react";
import { useDropzone } from "react-dropzone";

export default function UploadsPage() {
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [uploadMessage, setUploadMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: uploads, isLoading } = useQuery({
    queryKey: ["uploads"],
    queryFn: () => apiClient.getUploads(),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => apiClient.uploadBankCSV("1", file),
    onMutate: () => {
      setUploadStatus("uploading");
      setUploadMessage("Uploading file...");
    },
    onSuccess: (data) => {
      setUploadStatus("success");
      setUploadMessage(`Successfully uploaded ${data.filename} with ${data.row_count} rows`);
      queryClient.invalidateQueries({ queryKey: ["uploads"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      setTimeout(() => setUploadStatus("idle"), 3000);
    },
    onError: (error: any) => {
      setUploadStatus("error");
      setUploadMessage(error.message || "Upload failed");
      setTimeout(() => setUploadStatus("idle"), 5000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (uploadId: number) => apiClient.deleteUpload(uploadId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["uploads"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
    },
  });

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        uploadMutation.mutate(acceptedFiles[0]);
      }
    },
    [uploadMutation]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
    },
    multiple: false,
  });

  const handleDelete = (uploadId: number, filename: string) => {
    if (confirm(`Delete ${filename}?`)) {
      deleteMutation.mutate(uploadId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Uploads</h1>
        <p className="text-muted-foreground mt-1">
          Upload bank statements for processing
        </p>
      </div>

      {/* Upload Zone */}
      <GlassCard
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed cursor-pointer transition-all",
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-white/15 hover:border-primary/50 hover:bg-white/10",
          uploadStatus === "uploading" && "pointer-events-none opacity-50"
        )}
      >
        <input {...getInputProps()} />
        <div className="text-center py-12">
          {uploadStatus === "uploading" ? (
            <>
              <Loader2 className="h-12 w-12 mx-auto mb-4 text-primary animate-spin" />
              <p className="text-lg font-medium">Uploading...</p>
              <p className="text-sm text-muted-foreground mt-2">
                Please wait while we process your file
              </p>
            </>
          ) : uploadStatus === "success" ? (
            <>
              <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-green-500" />
              <p className="text-lg font-medium text-green-600 dark:text-green-400">
                Upload Successful!
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {uploadMessage}
              </p>
            </>
          ) : uploadStatus === "error" ? (
            <>
              <XCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
              <p className="text-lg font-medium text-red-600 dark:text-red-400">
                Upload Failed
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {uploadMessage}
              </p>
            </>
          ) : (
            <>
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-2">
                {isDragActive
                  ? "Drop your CSV file here"
                  : "Drag & drop CSV file here"}
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                or click to browse files
              </p>
              <div className="inline-block px-4 py-2 rounded-lg bg-white/10 text-sm text-muted-foreground">
                Supported format: .csv
              </div>
            </>
          )}
        </div>
      </GlassCard>

      {/* Upload History */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Upload History</h2>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <GlassCard key={i} className="h-20 animate-pulse" />
            ))}
          </div>
        ) : uploads?.length === 0 ? (
          <GlassCard>
            <p className="text-center text-muted-foreground py-8">
              No uploads yet. Upload your first CSV file above.
            </p>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {uploads?.map((upload) => (
              <GlassCard key={upload.id} hover>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="h-6 w-6 text-blue-500" />
                    </div>
                    <div>
                      <p className="font-semibold">{upload.filename}</p>
                      <p className="text-sm text-muted-foreground">
                        Uploaded {formatDateTime(upload.upload_date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Rows</p>
                      <p className="font-semibold tabular-nums">
                        {upload.row_count}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(upload.id, upload.filename)}
                      disabled={deleteMutation.isPending}
                      className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      {/* Instructions */}
      <GlassCard>
        <h3 className="text-lg font-semibold mb-3">CSV Format Requirements</h3>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>
            Your CSV file should contain the following columns:
          </p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>
              <strong className="text-foreground">Date</strong> - Transaction
              date (YYYY-MM-DD)
            </li>
            <li>
              <strong className="text-foreground">Description</strong> -
              Transaction description
            </li>
            <li>
              <strong className="text-foreground">Amount</strong> - Transaction
              amount (negative for debits, positive for credits)
            </li>
          </ul>
        </div>
      </GlassCard>
    </div>
  );
}
