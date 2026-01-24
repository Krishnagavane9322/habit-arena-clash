import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserPlus, UserCheck, Users, Search, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export const FriendsPanel = () => {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState("");

    const { data: friends = [] } = useQuery({
        queryKey: ['friends'],
        queryFn: async () => {
            const res = await api.get('/friends');
            return res.data;
        }
    });

    const { data: pendingRequests = [] } = useQuery({
        queryKey: ['friend-requests'],
        queryFn: async () => {
            const res = await api.get('/friends/pending');
            return res.data;
        }
    });

    const sendRequestMutation = useMutation({
        mutationFn: async (userId: string) => {
            const res = await api.post('/friends/request', { recipientId: userId });
            return res.data;
        },
        onSuccess: () => {
            toast({ title: "Friend request sent!" });
            setSearchTerm("");
        },
        onError: (error: any) => {
            toast({ 
                title: "Failed to send request", 
                description: error.response?.data?.message,
                variant: "destructive" 
            });
        }
    });

    const acceptRequestMutation = useMutation({
        mutationFn: async (requestId: string) => {
            const res = await api.put(`/friends/${requestId}/accept`);
            return res.data;
        },
        onSuccess: () => {
            toast({ title: "Friend request accepted!" });
            queryClient.invalidateQueries({ queryKey: ['friends'] });
            queryClient.invalidateQueries({ queryKey: ['friend-requests'] });
        },
        onError: (error: any) => {
             toast({ 
                title: "Failed to accept request", 
                description: error.response?.data?.message,
                variant: "destructive" 
            });
        }
    });

    // Mock search for users (In a real app, you'd have a search endpoint)
    // For now, we'll just simulate searching or need a real search endpoint.
    // Let's assume there is no user search endpoint yet, so I'll create one or skip this.
    // I'll skip the search logic for now and focus on displaying lists.
    
    return (
        <div className="space-y-6">
            {/* Pending Requests */}
            {pendingRequests.length > 0 && (
                <div className="bg-secondary/10 rounded-xl p-4 border border-secondary/20">
                    <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-secondary" />
                        Pending Requests
                    </h3>
                    <div className="space-y-3">
                        {pendingRequests.map((req: any) => (
                            <div key={req._id} className="flex items-center justify-between bg-background p-3 rounded-lg shadow-sm">
                                <div className="flex items-center gap-3">
                                    <img src={req.requester.avatar} alt={req.requester.username} className="w-10 h-10 rounded-full" />
                                    <div>
                                        <p className="font-semibold">{req.requester.username}</p>
                                        <p className="text-xs text-muted-foreground">{req.requester.xp} XP</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button 
                                        size="sm" 
                                        onClick={() => acceptRequestMutation.mutate(req._id)}
                                        disabled={acceptRequestMutation.isPending}
                                    >
                                        <Check className="w-4 h-4 mr-1" /> Accept
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Friends List */}
            <div className="card-gaming p-6">
                <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    My Friends ({friends.length})
                </h3>
                
                {friends.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <p>You haven't added any friends yet.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                        {friends.map((friend: any) => (
                            <div key={friend._id} className="flex items-center gap-4 p-3 rounded-xl bg-muted/30 border border-border/50">
                                <img src={friend.avatar} alt={friend.username} className="w-12 h-12 rounded-full border-2 border-primary/20" />
                                <div>
                                    <p className="font-bold">{friend.username}</p>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <span>{friend.xp} XP</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
