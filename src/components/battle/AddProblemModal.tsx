import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Search, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AddProblemModalProps {
  isOpen: boolean;
  onClose: () => void;
  battleId: string;
  onProblemAdded: () => void;
}

export function AddProblemModal({ isOpen, onClose, battleId, onProblemAdded }: AddProblemModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'dsa' | 'coding'>('dsa');
  const [adding, setAdding] = useState<string | null>(null);

  // Fetch DSA problems
  const { data: dsaProblems = [] } = useQuery({
    queryKey: ['dsa-problems'],
    queryFn: async () => {
      const res = await api.get('/dsa/problems');
      return res.data.problems || [];
    },
    enabled: selectedType === 'dsa' && isOpen
  });

  // Fetch Coding problems
  const { data: codingProblems = [] } = useQuery({
    queryKey: ['coding-problems-all'],
    queryFn: async () => {
      const res = await api.get('/coding/problems');
      return res.data.problems || [];
    },
    enabled: selectedType === 'coding' && isOpen
  });

  const problems = selectedType === 'dsa' ? dsaProblems : codingProblems;

  const filteredProblems = problems.filter((p: any) =>
    p.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddProblem = async (problemId: string) => {
    setAdding(problemId);
    try {
      await api.post(`/battles/${battleId}/problems`, {
        problemId,
        problemType: selectedType,
        xpReward: 50
      });
      onProblemAdded();
      onClose();
    } catch (error) {
      console.error('Failed to add problem:', error);
    } finally {
      setAdding(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Add Problems to Battle</DialogTitle>
        </DialogHeader>

        {/* Type selector */}
        <div className="flex gap-2 mb-4">
          <Button
            variant={selectedType === 'dsa' ? 'default' : 'outline'}
            onClick={() => setSelectedType('dsa')}
          >
            DSA Problems
          </Button>
          <Button
            variant={selectedType === 'coding' ? 'default' : 'outline'}
            onClick={() => setSelectedType('coding')}
          >
            Coding Problems
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search problems..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Problem list */}
        <div className="flex-1 overflow-y-auto space-y-2">
          {filteredProblems.map((problem: any) => (
            <div
              key={problem._id}
              className="p-4 border rounded-lg flex items-center justify-between hover:bg-muted/50 transition-colors"
            >
              <div className="flex-1">
                <h4 className="font-semibold">{problem.title}</h4>
                <div className="flex gap-2 mt-1">
                  <Badge variant={
                    problem.difficulty === 'Easy' ? 'default' :
                    problem.difficulty === 'Medium' ? 'secondary' : 'destructive'
                  }>
                    {problem.difficulty}
                  </Badge>
                  {problem.topic && <Badge variant="outline">{problem.topic}</Badge>}
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => handleAddProblem(problem._id)}
                disabled={adding === problem._id}
              >
                <Plus className="w-4 h-4 mr-1" />
                {adding === problem._id ? 'Adding...' : 'Add'}
              </Button>
            </div>
          ))}
          {filteredProblems.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              No problems found
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
