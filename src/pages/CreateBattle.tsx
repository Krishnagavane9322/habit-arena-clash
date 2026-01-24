import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import api from '@/lib/api';
import { Calendar, Users, Clock, Lock, Globe, Swords } from "lucide-react";

const categories = [
  { id: "DSA", label: "DSA", emoji: "💻" },
  { id: "Gym", label: "Gym", emoji: "💪" },
  { id: "Reading", label: "Reading", emoji: "📚" },
  { id: "Meditation", label: "Meditation", emoji: "🧘" },
  { id: "Coding", label: "Coding", emoji: "⌨️" },
  { id: "Custom", label: "Custom", emoji: "🎯" },
];

const durations = [
  { value: 7, label: "7 Days", description: "Sprint" },
  { value: 21, label: "21 Days", description: "Habit Formation" },
  { value: 30, label: "30 Days", description: "Full Challenge" },
];

const CreateBattle = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    category: "habit" as 'habit' | 'dsa' | 'coding',
    description: "",
    startDate: "",
    registrationDeadline: "",
    endDate: "",
    maxParticipants: 6,
    isPublic: true,
    checkInWindow: "6:00 AM - 11:59 PM",
    rules: "",
  });

  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a battle name",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);

    try {
      const battleData = {
        name: formData.name,
        category: formData.category,
        description: formData.description || `${formData.category} challenge`,
        startDate: formData.startDate,
        registrationDeadline: formData.registrationDeadline || formData.startDate,
        endDate: formData.endDate,
        visibility: formData.isPublic ? 'public' : 'private',
        maxParticipants: formData.maxParticipants,
      };

      const response = await api.post('/battles', battleData);
      
      toast({
        title: "Success!",
        description: "Battle created successfully",
      });

      // Redirect to battle room
      navigate(`/battle/${response.data._id}`);
    } catch (error: any) {
      console.error('Error creating battle:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to create battle",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const categoryEmoji = categories.find((c) => c.id === formData.category)?.emoji || "🎯";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-5xl mx-auto"
        >
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            Create a Battle
          </h1>
          <p className="text-muted-foreground mb-8">
            Set up your habit challenge and invite warriors to compete
          </p>

          <div className="grid lg:grid-cols-5 gap-8">
            {/* Form */}
            <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-6">
              {/* Battle Name */}
              <div className="card-gaming p-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Battle Name
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., 30-Day Fitness Challenge"
                  className="bg-background"
                  required
                />
              </div>

              {/* Battle Category */}
              <div className="card-gaming p-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Battle Type
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, category: 'habit' })}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      formData.category === 'habit'
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="text-2xl mb-2">🎯</div>
                    <div className="font-semibold">Habit Battle</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Track daily habits
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, category: 'dsa' })}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      formData.category === 'dsa' || formData.category === 'coding'
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="text-2xl mb-2">💻</div>
                    <div className="font-semibold">DSA Battle</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Solve coding problems
                    </div>
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="card-gaming p-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what participants will be doing..."
                  className="w-full h-24 px-4 py-3 bg-muted border-2 border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none"
                  required
                />
              </div>

              {/* Battle Dates */}
              <div className="card-gaming p-6">
                <label className="block text-sm font-medium text-foreground mb-4">
                  Battle Schedule
                </label>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-2">
                      Start Date & Time
                    </label>
                    <Input
                      type="datetime-local"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      required
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-2">
                      Registration Deadline (Optional)
                    </label>
                    <Input
                      type="datetime-local"
                      value={formData.registrationDeadline}
                      onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
                      className="w-full"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Leave empty to allow registration until battle starts
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-2">
                      End Date & Time
                    </label>
                    <Input
                      type="datetime-local"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      required
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              {/* Max Participants */}
              <div className="card-gaming p-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Max Participants
                </label>
                <div className="flex items-center gap-4">
                  <Users className="w-5 h-5 text-muted-foreground" />
                  <input
                    type="range"
                    min="2"
                    max="20"
                    value={formData.maxParticipants}
                    onChange={(e) =>
                      setFormData({ ...formData, maxParticipants: parseInt(e.target.value) })
                    }
                    className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <span className="font-display text-xl font-bold text-primary w-12 text-center">
                    {formData.maxParticipants}
                  </span>
                </div>
              </div>

              {/* Visibility */}
              <div className="card-gaming p-6">
                <label className="block text-sm font-medium text-foreground mb-4">
                  Visibility
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, isPublic: true })}
                    className={`p-4 rounded-lg border-2 transition-all flex items-center gap-3 ${
                      formData.isPublic
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <Globe className="w-5 h-5 text-primary" />
                    <div className="text-left">
                      <div className="font-medium text-foreground">Public</div>
                      <div className="text-xs text-muted-foreground">Anyone can join</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, isPublic: false })}
                    className={`p-4 rounded-lg border-2 transition-all flex items-center gap-3 ${
                      !formData.isPublic
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <Lock className="w-5 h-5 text-secondary" />
                    <div className="text-left">
                      <div className="font-medium text-foreground">Private</div>
                      <div className="text-xs text-muted-foreground">Invite only</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Check-in Window */}
              <div className="card-gaming p-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Daily Check-in Window
                </label>
                <div className="flex items-center gap-4">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <Input
                    value={formData.checkInWindow}
                    onChange={(e) => setFormData({ ...formData, checkInWindow: e.target.value })}
                    placeholder="e.g., 6:00 AM - 11:59 PM"
                  />
                </div>
              </div>

              {/* Rules */}
              <div className="card-gaming p-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Rules (Optional)
                </label>
                <textarea
                  value={formData.rules}
                  onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
                  placeholder="Set specific rules for check-ins..."
                  className="w-full h-24 px-4 py-3 bg-muted border-2 border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none"
                />
              </div>

              {/* Submit */}
              <Button type="submit" size="xl" className="w-full" disabled={isCreating}>
                {isCreating ? "Creating Battle..." : "Create Battle"}
              </Button>
            </form>

            {/* Preview */}
            <div className="lg:col-span-2">
              <div className="sticky top-24">
                <h3 className="font-display text-sm uppercase tracking-wider text-muted-foreground mb-4">
                  Live Preview
                </h3>
                <div className="card-gaming p-5 border-l-4 border-primary">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">{categoryEmoji}</span>
                        <span className="text-xs font-display uppercase tracking-wider text-muted-foreground">
                          {formData.category}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-foreground">
                        {formData.name || "Battle Name"}
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-primary/20 text-primary">
                      Preview
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground mb-4">
                    {formData.description || "Your battle description will appear here..."}
                  </p>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 mb-4 text-center">
                    <div className="bg-muted/50 rounded-lg p-2">
                      <Calendar className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">Starts</p>
                      <p className="font-semibold text-foreground text-xs">
                        {formData.startDate ? new Date(formData.startDate).toLocaleDateString() : 'Not set'}
                      </p>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-2">
                      <Calendar className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">Ends</p>
                      <p className="font-semibold text-foreground text-xs">
                        {formData.endDate ? new Date(formData.endDate).toLocaleDateString() : 'Not set'}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-4 text-center">
                    <div className="bg-muted/50 rounded-lg p-2">
                      <Users className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">Players</p>
                      <p className="font-semibold text-foreground">0/{formData.maxParticipants}</p>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-2">
                      {formData.isPublic ? (
                        <Globe className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                      ) : (
                        <Lock className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                      )}
                      <p className="text-xs text-muted-foreground">Access</p>
                      <p className="font-semibold text-foreground">
                        {formData.isPublic ? "Public" : "Private"}
                      </p>
                    </div>
                  </div>

                  {/* Check-in Window */}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <Clock className="w-4 h-4" />
                    <span>Check-in: {formData.checkInWindow}</span>
                  </div>

                  {/* Rules */}
                  {formData.rules && (
                    <div className="p-3 bg-muted/30 rounded-lg">
                      <p className="text-xs font-display uppercase tracking-wider text-muted-foreground mb-1">
                        Rules
                      </p>
                      <p className="text-sm text-foreground">{formData.rules}</p>
                    </div>
                  )}

                  {/* Action */}
                  <Button variant="gaming" className="w-full mt-4" disabled>
                    <Swords className="w-4 h-4 mr-2" />
                    Join Battle
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default CreateBattle;
