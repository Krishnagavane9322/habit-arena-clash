import { Terminal, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export type OutputType = 'info' | 'success' | 'error' | 'log';

export interface ConsoleOutput {
  type: OutputType;
  message: string;
  timestamp: Date;
}

interface OutputConsoleProps {
  outputs: ConsoleOutput[];
  isRunning: boolean;
}

export function OutputConsole({ outputs, isRunning }: OutputConsoleProps) {
  const getIcon = (type: OutputType) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-gaming-success" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-gaming-hp" />;
      default:
        return <Terminal className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTextColor = (type: OutputType) => {
    switch (type) {
      case 'success':
        return 'text-gaming-success';
      case 'error':
        return 'text-gaming-hp';
      default:
        return 'text-foreground';
    }
  };

  return (
    <div className="bg-background rounded-lg border border-border overflow-hidden h-full">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/50">
        <Terminal className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">Console</span>
        {isRunning && (
          <span className="text-xs text-gaming-xp animate-pulse">Running...</span>
        )}
      </div>
      
      <div className="p-4 h-[200px] overflow-y-auto font-mono text-sm space-y-2">
        <AnimatePresence>
          {outputs.length === 0 ? (
            <p className="text-muted-foreground text-xs">
              Click "Run Code" to see output here...
            </p>
          ) : (
            outputs.map((output, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-start gap-2"
              >
                {getIcon(output.type)}
                <pre className={cn('whitespace-pre-wrap break-all', getTextColor(output.type))}>
                  {output.message}
                </pre>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
