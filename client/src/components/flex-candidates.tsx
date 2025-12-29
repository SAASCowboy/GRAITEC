import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Download } from "lucide-react";
import * as XLSX from 'xlsx';
import type { FlexCandidate } from "@/lib/excel-parser";

interface FlexCandidatesProps {
  candidates: FlexCandidate[];
}

export function FlexCandidates({ candidates }: FlexCandidatesProps) {
  const handleDownload = () => {
    const ws = XLSX.utils.json_to_sheet(candidates);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Flex Candidates");
    XLSX.writeFile(wb, "flex_candidates.xlsx");
  };

  return (
    <Card className="col-span-1 lg:col-span-3">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Flex Model Candidates</CardTitle>
          <CardDescription>
            Users with less than 84 days of usage per year. Consider switching them to Flex tokens.
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Export List
          </Button>
          <Button variant="default" size="sm" asChild>
            <a href="https://www.autodesk.com/buying/flex/estimator-tool" target="_blank" rel="noopener noreferrer">
              Flex Estimator <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="max-h-[400px] overflow-auto rounded-md border">
          <Table>
            <TableHeader className="bg-muted/50 sticky top-0">
              <TableRow>
                <TableHead>User Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Current Subscription</TableHead>
                <TableHead>Products Used</TableHead>
                <TableHead className="text-right">Total Usage Days</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {candidates.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No candidates found or no data loaded.
                  </TableCell>
                </TableRow>
              ) : (
                candidates.map((candidate, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">
                      {candidate.firstName} {candidate.lastName}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{candidate.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-normal text-xs">
                        {candidate.currentSubscription || 'Unknown'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-normal">
                        {candidate.product}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {candidate.daysUsed}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-emerald-600 text-xs font-medium">
                        Switch to Flex
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
