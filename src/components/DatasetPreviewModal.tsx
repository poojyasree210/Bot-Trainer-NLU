import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';

import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';

import { ScrollArea } from '@/components/ui/scroll-area';

interface DatasetPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataset: any | null;
}

const DatasetPreviewModal = ({ open, onOpenChange, dataset }: DatasetPreviewModalProps) => {

  // SAFETY: if dataset missing → don't render
  if (!dataset) return null;

  // SAFETY: ensure preview exists
  const preview = Array.isArray(dataset.preview) ? dataset.preview : [];

  const renderPreview = () => {
    // JSON preview handling
    if (dataset.type === 'json') {
      return (
        <ScrollArea className="h-[400px] w-full rounded-md border">
          <pre className="p-4 text-sm">
            {JSON.stringify(preview, null, 2)}
          </pre>
        </ScrollArea>
      );
    }

    // CSV handling — prevent crashes
    if (preview.length === 0) {
      return <p className="text-center text-muted-foreground">No data to preview.</p>;
    }

    // SAFETY: ensure row[0] exists
    const firstRow = preview[0] || {};
    const headers = Object.keys(firstRow);

    return (
      <ScrollArea className="h-[400px] w-full rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {headers.map((header, idx) => (
                <TableHead key={idx}>{header}</TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {preview.map((row, rowIdx) => (
              <TableRow key={rowIdx}>
                {headers.map((header, cellIdx) => (
                  <TableCell key={cellIdx}>
                    {row?.[header] ?? ""}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Dataset Preview</DialogTitle>
          <DialogDescription>
            <div className="space-y-1 mt-2">
              <p><strong>Name:</strong> {dataset.name}</p>
              <p><strong>Total Rows:</strong> {dataset.totalRows}</p>
              <p><strong>Type:</strong> {dataset.type?.toUpperCase?.()}</p>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">{renderPreview()}</div>
      </DialogContent>
    </Dialog>
  );
};

export default DatasetPreviewModal;
