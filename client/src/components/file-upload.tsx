import { useCallback, useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, Info, Lock, Unlock } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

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
  const [termsAccepted, setTermsAccepted] = useState(false);
  const isDev = import.meta.env.DEV;
  const passwordCorrect = password.toLowerCase() === 'optimize';
  const isUnlocked = isDev || (passwordCorrect && termsAccepted);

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
      <div className="flex flex-col md:flex-row gap-8 items-center md:items-stretch">
        {/* Upload Area */}
        <div className="flex-1 w-full">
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

          {!isDev && passwordCorrect && (
            <div className="mt-3 flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
              <Checkbox
                id="terms"
                checked={termsAccepted}
                onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                data-testid="checkbox-terms"
              />
              <label htmlFor="terms" className="text-xs text-muted-foreground select-none">
                I have read and accept the{' '}
                <Dialog>
                  <DialogTrigger asChild>
                    <button type="button" className="text-primary underline hover:text-primary/80 font-medium" data-testid="link-terms">
                      Terms of Use
                    </button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-lg font-bold">CLIENT OPTIMIZER TOOL TERMS OF USE</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 text-sm text-muted-foreground leading-relaxed mt-4">
                      <p>This GRAITEC Client Optimizer Tool Terms of Use apply to your usage of the Client Optimizer Tool ("Tool"). By installing and using the Tool user acknowledges acceptance of these terms.</p>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">1. Purpose and Scope</h4>
                        <p>The Tool is an internal solution designed to assist Graitec sales teams by generating consolidated reports summarizing customer‑related information, including product purchases, license consumption, and agreement status. The external sharing of the reports generated with the Tool (total or partial) is allowed in PDF format but users cannot share in any event the actual link to the tool.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">2. Responsible Use & Human Oversight</h4>
                        <p>Users must always critically review and verify the accuracy and relevance of all outputs generated by the Tool before using them in any business context. Users must challenge any inconsistencies or anomalies and avoid relying on outputs without proper human validation.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">3. Confidentiality and Internal Use</h4>
                        <p>The results, reports, insights, or any output generated by the Tool are strictly confidential (the Output). They must only be shared internally, and solely with Graitec employees who have a legitimate need to know for the performance of their duties. Users are entitled to share the Output with customers but only in PDF format and no by means of the link generated by the Tool.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">4. Access Permissions and Customer Data Restrictions</h4>
                        <p>Users may only access information relating to the customers they are formally responsible for. Accessing, reviewing, or using information related to customers outside one's scope is strictly prohibited.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">5. Mandatory Training & Manager Approval</h4>
                        <p>Before receiving access to the Tool, each user must complete the required training and demonstrate correct and responsible use to their direct manager, and obtain manager approval in writing. No user may access the Tool without meeting these prerequisites.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">6. Alignment with Graitec Policies</h4>
                        <p>Use of the Tool must comply with all applicable internal Graitec policies, including the Code of Conduct, the Data protection Policy which includes the AI Policy. All personal data obtained from the Tool must be used strictly for professional purposes directly related to the user's role and responsibilities. Use of such data for any unrelated or personal purpose is prohibited.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">7. Disciplinary Consequences</h4>
                        <p>Any breach of these Terms of Use including unauthorized access, misuse of customer data, external sharing of Tool outputs, or failure to validate outputs, constitutes misconduct and may lead to disciplinary action, including termination.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">8. Monitoring & Audit</h4>
                        <p>Graitec may implement monitoring mechanisms to verify compliance with these Terms of Use. User activity related to the Tool may be logged, reviewed, and audited when necessary.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">9. Acceptance of Terms</h4>
                        <p>Access to and use of the License Optimizer Tool is conditional upon the user's acknowledgment and acceptance of these Terms of Use. Graitec may require a signed acknowledgment before granting access.</p>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </label>
            </div>
          )}
        </div>

        {/* Process Steps */}
        <div className="w-72 mx-auto md:mx-0 shrink-0 bg-card rounded-xl border border-border p-6">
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
          
          <div className="mt-4 pt-4 border-t border-border flex items-center gap-2">
            <span className="text-base font-bold text-foreground whitespace-nowrap">Created for</span>
            <Input
              type="text"
              placeholder="Company Name"
              value={companyName}
              onChange={(e) => onCompanyNameChange?.(e.target.value)}
              className="flex-1 text-sm"
              data-testid="input-company-name"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
