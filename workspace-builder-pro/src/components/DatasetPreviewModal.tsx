import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';

interface DatasetPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataset: {
    name: string;
    size: number;
    totalRows: number;
    preview: any[];
    type: 'csv' | 'json';
  } | null;
}

const DatasetPreviewModal = ({ open, onOpenChange, dataset }: DatasetPreviewModalProps) => {
  if (!dataset) return null;

  const renderPreview = () => {
    if (dataset.type === 'json') {
      return (
        <ScrollArea className="h-[400px] w-full rounded-md border">
          <pre className="p-4 text-sm">
            {JSON.stringify(dataset.preview, null, 2)}
          </pre>
        </ScrollArea>
      );
    }

    // CSV preview as table
    if (dataset.preview.length === 0) return <p>No data to preview</p>;
    
    const headers = Object.keys(dataset.preview[0]);
    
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
            {dataset.preview.map((row, rowIdx) => (
              <TableRow key={rowIdx}>
                {headers.map((header, cellIdx) => (
                  <TableCell key={cellIdx}>{row[header]}</TableCell>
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
              <p><strong>Size:</strong> {(dataset.size / 1024).toFixed(2)} KB</p>
              <p><strong>Total Rows:</strong> {dataset.totalRows}</p>
              <p><strong>Type:</strong> {dataset.type.toUpperCase()}</p>
            </div>
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          {renderPreview()}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DatasetPreviewModal;
