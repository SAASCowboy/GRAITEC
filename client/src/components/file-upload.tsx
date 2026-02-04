import { useCallback, useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, Info, Lock, Unlock } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Input } from '@/components/ui/input';

const PROCESS_STEPS = [
  { step: 1, label: "Load Usage Data" },
  { step: 2, label: "Identify Trends and Insights" },
  { step: 3, label: "Optimize Investment" },
  { step: 4, label: "Create a Success Plan" },
  { step: 5, label: "Generate Report" }
];

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  isLoading?: boolean;
  companyName?: string;
  onCompanyNameChange?: (name: string) => void;
}

export function FileUpload({ onFileUpload, isLoading, companyName = "", onCompanyNameChange }: FileUploadProps) {
  const [password, setPassword] = useState('');
  const isDev = import.meta.env.DEV;
  const isUnlocked = isDev || password.toLowerCase() === 'optimize';

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0 && isUnlocked) {
      onFileUpload(acceptedFiles[0]);
    }
  }, [onFileUpload, isUnlocked]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv']
    },
    maxFiles: 1,
    disabled: !isUnlocked
  });

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="flex flex-col lg:flex-row gap-8 items-stretch">
        {/* Upload Area */}
        <div className="flex-1">
          <div
            {...getRootProps()}
            className={cn(
              "relative group cursor-pointer overflow-hidden rounded-xl border-2 border-dashed transition-all duration-300 ease-in-out h-full",
              isDragActive 
                ? "border-primary bg-primary/5 scale-[1.02]" 
                : "border-border bg-card hover:border-primary/50 hover:bg-accent/50",
              isLoading ? "opacity-50 pointer-events-none" : ""
            )}
          >
            <input {...getInputProps()} data-testid="input-file-upload" />
            
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center space-y-4">
              <div className={cn(
                "p-4 rounded-full bg-primary/10 transition-transform duration-300 group-hover:scale-110",
                isDragActive ? "scale-110" : ""
              )}>
                {isLoading ? (
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                ) : (
                  <Upload className="w-8 h-8 text-primary" />
                )}
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl font-semibold tracking-tight">
                  {isDragActive ? "Drop the file here" : "Upload usage report"}
                </h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  Drag and drop your CSV or Excel file here, or click to browse.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-3 py-1 rounded-full border border-border/50">
                <FileSpreadsheet className="w-3 h-3" />
                <span>Supports .xlsx, .xls, .csv</span>
              </div>
              
              <div className="mt-4 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <span className="text-sm text-muted-foreground whitespace-nowrap">Created for</span>
                <Input
                  type="text"
                  placeholder="Company Name"
                  value={companyName}
                  onChange={(e) => onCompanyNameChange?.(e.target.value)}
                  className="max-w-[200px] text-sm"
                  data-testid="input-company-name"
                />
              </div>
            </div>
          </div>
          
          {!isDev && (
            <div className="mt-4 flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
              {isUnlocked ? (
                <Unlock className="w-4 h-4 text-green-600" />
              ) : (
                <Lock className="w-4 h-4 text-muted-foreground" />
              )}
              <Input
                type="text"
                placeholder="Enter password to unlock"
                value={'*'.repeat(password.length)}
                onChange={(e) => {
                  const newLen = e.target.value.length;
                  if (newLen > password.length) {
                    setPassword(password + e.target.value.slice(-1));
                  } else {
                    setPassword(password.slice(0, newLen));
                  }
                }}
                className={cn(
                  "max-w-[200px] text-center text-sm text-white",
                  isUnlocked && "border-green-500 focus-visible:ring-green-500"
                )}
                data-testid="input-password"
              />
            </div>
          )}
        </div>

        {/* Process Steps */}
        <div className="lg:w-72 bg-card rounded-xl border border-border p-6">
          <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            How It Works
          </h4>
          <div className="space-y-4">
            {PROCESS_STEPS.map((item) => (
              <div key={item.step} className="flex items-start gap-3">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[#1E0F69] text-white flex items-center justify-center text-sm font-bold">
                  {item.step}
                </div>
                <div className="pt-0.5 flex items-center gap-1.5">
                  <span className="text-sm font-medium text-foreground">{item.label}</span>
                  {item.step === 1 && (
                    <Tooltip delayDuration={0}>
                      <TooltipTrigger asChild>
                        <Info className="w-4 h-4 text-muted-foreground hover:text-primary cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-md p-5 text-sm leading-relaxed bg-slate-900 text-white border-slate-700">
                        <p className="font-semibold mb-2">How to download usage data:</p>
                        <ul className="space-y-1.5 list-disc pl-4">
                          <li className="text-white">Sign into your Autodesk account at <a href="https://manage.autodesk.com" target="_blank" rel="noopener noreferrer" className="font-medium text-blue-400 hover:text-blue-300 underline">manage.autodesk.com</a></li>
                          <li className="text-slate-300">Select <span className="font-medium">Reporting</span>, and then select <span className="font-medium">Export</span>.</li>
                          <li className="text-white">Update the selected team to <span className="font-medium">All Teams</span>.</li>
                          <li className="text-slate-300">Ensure the <span className="font-medium">Subscriptions, Users, Groups, and Usage</span> Categories are all enabled.</li>
                          <li className="text-white">Next, update the date range to the <span className="font-medium">past 12 months</span>. Select Apply.</li>
                          <li className="text-slate-300">Now, select the <span className="font-medium">Export</span> button.</li>
                          <li className="text-white">Under Export History, click <span className="font-medium">Download</span> when the status is available for the "All data" report.</li>
                        </ul>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
