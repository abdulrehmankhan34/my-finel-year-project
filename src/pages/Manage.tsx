import { ComponentType, FormEvent, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/api";
import { useLoyalty } from "@/context/LoyaltyContext";
import { toast } from "sonner";
import { ChevronRight, Gift, Receipt, UserPlus } from "lucide-react";

type ManageSection = "customer" | "reward" | "transaction";
type ManageCustomer = {
  id: number;
  name: string;
  membership_no?: string | null;
  email?: string | null;
  phone?: string | null;
  status?: "active" | "inactive";
};

type ManageReward = {
  id: number;
  title: string;
  points_cost: number;
  category?: string | null;
  stock?: number | null;
  is_active: boolean;
};

type ManageTransaction = {
  id: number;
  type: "earn" | "redeem" | "adjust" | "expire";
  points: number;
  source: string;
  created_at: string;
};

export default function Manage() {
  const { user, refreshData } = useLoyalty();
  const [activeSection, setActiveSection] = useState<ManageSection>("customer");

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerDob, setCustomerDob] = useState("");
  const [customerGender, setCustomerGender] = useState<"male" | "female" | "other" | "">("");
  const [customerChannel, setCustomerChannel] = useState("web");

  const [rewardTitle, setRewardTitle] = useState("");
  const [rewardDescription, setRewardDescription] = useState("");
  const [rewardCategory, setRewardCategory] = useState("General");
  const [rewardPoints, setRewardPoints] = useState("");
  const [rewardTier, setRewardTier] = useState<"Bronze" | "Silver" | "Gold" | "Platinum" | "">("");
  const [rewardEmoji, setRewardEmoji] = useState("🎁");
  const [rewardStock, setRewardStock] = useState("");
  const [rewardValidFrom, setRewardValidFrom] = useState("");
  const [rewardValidTo, setRewardValidTo] = useState("");
  const [rewardFeatured, setRewardFeatured] = useState(false);

  const [pointsAction, setPointsAction] = useState<"earn" | "redeem" | "adjust">("earn");
  const [pointsCustomerId, setPointsCustomerId] = useState(user?.id ?? "");
  const [pointsAmount, setPointsAmount] = useState("");
  const [pointsSource, setPointsSource] = useState("manual_adjustment");
  const [pointsChannel, setPointsChannel] = useState("admin_panel");
  const [pointsIdempotency, setPointsIdempotency] = useState("");
  const [customers, setCustomers] = useState<ManageCustomer[]>([]);
  const [rewards, setRewards] = useState<ManageReward[]>([]);
  const [transactionHistory, setTransactionHistory] = useState<ManageTransaction[]>([]);
  const [editingCustomerId, setEditingCustomerId] = useState<number | null>(null);
  const [editingRewardId, setEditingRewardId] = useState<number | null>(null);

  const handleCreateCustomer = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/customers", {
        method: "POST",
        body: JSON.stringify({
          name: customerName,
          email: customerEmail,
          phone: customerPhone || null,
          date_of_birth: customerDob || null,
          gender: customerGender || null,
          enrollment_channel: customerChannel || null,
          status: "active",
        }),
      });
      toast.success("Customer added successfully.");
      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setCustomerDob("");
      setCustomerGender("");
      setCustomerChannel("web");
      await loadManagementData();
      await refreshData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add customer.");
    }
  };

  const handleCreateReward = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/rewards", {
        method: "POST",
        body: JSON.stringify({
          title: rewardTitle,
          description: rewardDescription || null,
          category: rewardCategory || null,
          points_cost: Number(rewardPoints),
          tier_required: rewardTier || null,
          image_emoji: rewardEmoji || null,
          stock: rewardStock ? Number(rewardStock) : null,
          is_active: true,
          is_featured: rewardFeatured,
          valid_from: rewardValidFrom || null,
          valid_to: rewardValidTo || null,
        }),
      });
      toast.success("Reward added successfully.");
      setRewardTitle("");
      setRewardDescription("");
      setRewardCategory("General");
      setRewardPoints("");
      setRewardTier("");
      setRewardEmoji("🎁");
      setRewardStock("");
      setRewardValidFrom("");
      setRewardValidTo("");
      setRewardFeatured(false);
      await loadManagementData();
      await refreshData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add reward.");
    }
  };

  const handleAdjustPoints = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const endpoint = pointsAction === "earn"
        ? "/points/earn"
        : pointsAction === "redeem"
          ? "/points/redeem"
          : "/points/adjust";
      await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify({
          customer_id: Number(pointsCustomerId),
          points: pointsAction === "adjust" ? Number(pointsAmount) : Math.abs(Number(pointsAmount)),
          source: pointsSource,
          channel: pointsChannel,
          idempotency_key: pointsIdempotency || null,
          meta: { adjusted_by: "manage_panel" },
        }),
      });
      toast.success(`Points ${pointsAction === "earn" ? "added" : pointsAction === "redeem" ? "redeemed" : "adjusted"} successfully.`);
      setPointsAmount("");
      setPointsSource("manual_adjustment");
      setPointsChannel("admin_panel");
      setPointsIdempotency("");
      await loadTransactionHistory(pointsCustomerId);
      await refreshData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to adjust points.");
    }
  };

  const extractPaginatedList = <T,>(payload: { data: unknown }): T[] => {
    const root = payload.data as { data?: T[] } | T[];
    return Array.isArray(root) ? root : Array.isArray(root?.data) ? root.data : [];
  };

  const loadManagementData = async () => {
    try {
      const [customerRes, rewardRes] = await Promise.all([
        apiRequest<{ data: unknown }>("/customers"),
        apiRequest<{ data: unknown }>("/rewards"),
      ]);
      setCustomers(extractPaginatedList<ManageCustomer>(customerRes));
      setRewards(extractPaginatedList<ManageReward>(rewardRes));
    } catch {
      // Keep forms usable even if list endpoints fail.
    }
  };

  const loadTransactionHistory = async (customerId: string) => {
    if (!customerId) return;
    try {
      const response = await apiRequest<{ data: unknown }>(`/customers/${customerId}/transactions`);
      setTransactionHistory(extractPaginatedList<ManageTransaction>(response));
    } catch {
      setTransactionHistory([]);
    }
  };

  const handleUpdateCustomer = async (customer: ManageCustomer) => {
    try {
      await apiRequest(`/customers/${customer.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: customer.name,
          phone: customer.phone ?? null,
          status: customer.status ?? "active",
        }),
      });
      toast.success("Customer updated.");
      setEditingCustomerId(null);
      await loadManagementData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update customer.");
    }
  };

  const handleUpdateReward = async (reward: ManageReward) => {
    try {
      await apiRequest(`/rewards/${reward.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: reward.title,
          category: reward.category ?? "General",
          points_cost: reward.points_cost,
          stock: reward.stock ?? null,
          is_active: reward.is_active,
        }),
      });
      toast.success("Reward updated.");
      setEditingRewardId(null);
      await loadManagementData();
      await refreshData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update reward.");
    }
  };

  const updateCustomerDraft = (customerId: number, patch: Partial<ManageCustomer>) => {
    setCustomers((prev) => prev.map((c) => (c.id === customerId ? { ...c, ...patch } : c)));
  };

  const updateRewardDraft = (rewardId: number, patch: Partial<ManageReward>) => {
    setRewards((prev) => prev.map((r) => (r.id === rewardId ? { ...r, ...patch } : r)));
  };

  useEffect(() => {
    loadManagementData();
  }, []);

  useEffect(() => {
    if (pointsCustomerId) {
      loadTransactionHistory(pointsCustomerId);
    }
  }, [pointsCustomerId]);

  const manageItems: Array<{
    key: ManageSection;
    label: string;
    icon: ComponentType<{ className?: string }>;
  }> = [
    { key: "customer", label: "Customers", icon: UserPlus },
    { key: "reward", label: "Rewards", icon: Gift },
    { key: "transaction", label: "Transactions", icon: Receipt },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-foreground">Manage</h1>
        <p className="text-muted-foreground text-sm mt-1">Use the manage menu to create customers, rewards, and transactions.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[290px_1fr] gap-4 items-start">
        <aside className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <p className="text-sm font-semibold tracking-wide text-foreground">MANAGE</p>
            <button type="button" className="text-xs text-muted-foreground hover:text-foreground">Close</button>
          </div>
          <nav className="p-2">
            {manageItems.map((item, index) => {
              const isActive = item.key === activeSection;

              return (
                <button
                  key={`${item.label}-${index}`}
                  type="button"
                  onClick={() => setActiveSection(item.key)}
                  className={`w-full flex items-center justify-between rounded-md px-3 py-2.5 text-sm transition-colors ${
                    isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  <ChevronRight className="h-4 w-4 opacity-70" />
                </button>
              );
            })}
          </nav>
        </aside>

        <Card className="bg-card border border-border shadow-sm rounded-xl min-h-[520px]">
          {activeSection === "customer" && (
            <>
              <CardHeader>
                <CardTitle className="text-base">Create Customer</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateCustomer} className="space-y-3 max-w-xl">
                  <div className="space-y-1.5">
                    <Label>Name</Label>
                    <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Email</Label>
                    <Input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Phone (optional)</Label>
                    <Input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Date of Birth</Label>
                      <Input type="date" value={customerDob} onChange={(e) => setCustomerDob(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Gender</Label>
                      <Select value={customerGender} onValueChange={(value: "male" | "female" | "other") => setCustomerGender(value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Enrollment Channel</Label>
                    <Input value={customerChannel} onChange={(e) => setCustomerChannel(e.target.value)} />
                  </div>
                  <Button type="submit">Create Customer</Button>
                </form>

                <div className="mt-6 space-y-2">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Existing Customers</p>
                  <div className="space-y-2 max-h-72 overflow-auto pr-1">
                    {customers.map((customer) => (
                      <div key={customer.id} className="rounded-md border border-border p-3 space-y-2">
                        {editingCustomerId === customer.id ? (
                          <div className="space-y-2">
                            <Input
                              value={customer.name}
                              onChange={(e) => updateCustomerDraft(customer.id, { name: e.target.value })}
                              placeholder="Customer name"
                            />
                            <Input
                              value={customer.phone ?? ""}
                              onChange={(e) => updateCustomerDraft(customer.id, { phone: e.target.value })}
                              placeholder="Phone"
                            />
                            <Select
                              value={customer.status ?? "active"}
                              onValueChange={(value: "active" | "inactive") => updateCustomerDraft(customer.id, { status: value })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        ) : (
                          <>
                            <div className="text-sm font-medium">{customer.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {customer.membership_no ?? `ID:${customer.id}`} • {customer.email ?? "No email"}
                            </div>
                          </>
                        )}
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant={editingCustomerId === customer.id ? "default" : "secondary"}
                            onClick={() => setEditingCustomerId(editingCustomerId === customer.id ? null : customer.id)}
                          >
                            {editingCustomerId === customer.id ? "Cancel" : "Edit"}
                          </Button>
                          {editingCustomerId === customer.id && (
                            <Button type="button" size="sm" onClick={() => handleUpdateCustomer(customer)}>
                              Save
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </>
          )}

          {activeSection === "reward" && (
            <>
              <CardHeader>
                <CardTitle className="text-base">Create Reward</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateReward} className="space-y-3 max-w-xl">
                  <div className="space-y-1.5">
                    <Label>Title</Label>
                    <Input value={rewardTitle} onChange={(e) => setRewardTitle(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Description</Label>
                    <Textarea value={rewardDescription} onChange={(e) => setRewardDescription(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Category</Label>
                    <Input value={rewardCategory} onChange={(e) => setRewardCategory(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Points Cost</Label>
                    <Input type="number" min="1" value={rewardPoints} onChange={(e) => setRewardPoints(e.target.value)} required />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Tier Required</Label>
                      <Select value={rewardTier} onValueChange={(value: "Bronze" | "Silver" | "Gold" | "Platinum") => setRewardTier(value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Optional tier" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Bronze">Bronze</SelectItem>
                          <SelectItem value="Silver">Silver</SelectItem>
                          <SelectItem value="Gold">Gold</SelectItem>
                          <SelectItem value="Platinum">Platinum</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Image Emoji</Label>
                      <Input value={rewardEmoji} onChange={(e) => setRewardEmoji(e.target.value)} maxLength={10} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Stock (optional)</Label>
                    <Input type="number" min="0" value={rewardStock} onChange={(e) => setRewardStock(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Valid From</Label>
                      <Input type="datetime-local" value={rewardValidFrom} onChange={(e) => setRewardValidFrom(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Valid To</Label>
                      <Input type="datetime-local" value={rewardValidTo} onChange={(e) => setRewardValidTo(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Featured</Label>
                    <Select
                      value={rewardFeatured ? "yes" : "no"}
                      onValueChange={(value: "yes" | "no") => setRewardFeatured(value === "yes")}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no">No</SelectItem>
                        <SelectItem value="yes">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit">Create Reward</Button>
                </form>

                <div className="mt-6 space-y-2">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Existing Rewards</p>
                  <div className="space-y-2 max-h-72 overflow-auto pr-1">
                    {rewards.map((reward) => (
                      <div key={reward.id} className="rounded-md border border-border p-3 space-y-2">
                        {editingRewardId === reward.id ? (
                          <div className="space-y-2">
                            <Input
                              value={reward.title}
                              onChange={(e) => updateRewardDraft(reward.id, { title: e.target.value })}
                              placeholder="Reward title"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <Input
                                type="number"
                                min="1"
                                value={reward.points_cost}
                                onChange={(e) => updateRewardDraft(reward.id, { points_cost: Number(e.target.value) })}
                                placeholder="Points"
                              />
                              <Input
                                value={reward.category ?? ""}
                                onChange={(e) => updateRewardDraft(reward.id, { category: e.target.value })}
                                placeholder="Category"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <Input
                                type="number"
                                min="0"
                                value={reward.stock ?? ""}
                                onChange={(e) => updateRewardDraft(reward.id, { stock: e.target.value ? Number(e.target.value) : null })}
                                placeholder="Stock"
                              />
                              <Select
                                value={reward.is_active ? "active" : "inactive"}
                                onValueChange={(value: "active" | "inactive") => updateRewardDraft(reward.id, { is_active: value === "active" })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="active">Active</SelectItem>
                                  <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="text-sm font-medium">{reward.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {reward.points_cost} pts • {reward.category ?? "General"} • {reward.is_active ? "Active" : "Inactive"}
                            </div>
                          </>
                        )}
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant={editingRewardId === reward.id ? "default" : "secondary"}
                            onClick={() => setEditingRewardId(editingRewardId === reward.id ? null : reward.id)}
                          >
                            {editingRewardId === reward.id ? "Cancel" : "Edit"}
                          </Button>
                          {editingRewardId === reward.id && (
                            <Button type="button" size="sm" onClick={() => handleUpdateReward(reward)}>
                              Save
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </>
          )}

          {activeSection === "transaction" && (
            <>
              <CardHeader>
                <CardTitle className="text-base">Create Transaction</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAdjustPoints} className="space-y-3 max-w-xl">
                  <div className="space-y-1.5">
                    <Label>Action</Label>
                    <Select value={pointsAction} onValueChange={(value: "earn" | "redeem" | "adjust") => setPointsAction(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select action" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="earn">Earn</SelectItem>
                        <SelectItem value="redeem">Redeem</SelectItem>
                        <SelectItem value="adjust">Adjust (+/-)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Customer ID</Label>
                    <Select value={pointsCustomerId} onValueChange={setPointsCustomerId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select customer" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map((customer) => (
                          <SelectItem key={customer.id} value={String(customer.id)}>
                            {customer.name} ({customer.membership_no ?? `ID:${customer.id}`})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Customer ID (manual)</Label>
                    <Input
                      type="number"
                      min="1"
                      value={pointsCustomerId}
                      onChange={(e) => setPointsCustomerId(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Points</Label>
                    <Input
                      type="number"
                      min={pointsAction === "adjust" ? undefined : "1"}
                      value={pointsAmount}
                      onChange={(e) => setPointsAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Source</Label>
                    <Input value={pointsSource} onChange={(e) => setPointsSource(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Channel</Label>
                    <Input value={pointsChannel} onChange={(e) => setPointsChannel(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Idempotency Key (optional)</Label>
                    <Input value={pointsIdempotency} onChange={(e) => setPointsIdempotency(e.target.value)} />
                  </div>
                  <Button type="submit">
                    {pointsAction === "earn" ? "Add Points" : pointsAction === "redeem" ? "Redeem Points" : "Adjust Points"}
                  </Button>
                </form>

                <div className="mt-6 space-y-2">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Transaction History</p>
                  <div className="space-y-2 max-h-72 overflow-auto pr-1">
                    {transactionHistory.map((tx) => (
                      <div key={tx.id} className="rounded-md border border-border p-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium capitalize">{tx.type}</p>
                          <p className="text-xs text-muted-foreground">{tx.source} • {new Date(tx.created_at).toLocaleString()}</p>
                        </div>
                        <span className={`text-sm font-semibold ${tx.points >= 0 ? "text-success" : "text-destructive"}`}>
                          {tx.points > 0 ? "+" : ""}{tx.points}
                        </span>
                      </div>
                    ))}
                    {transactionHistory.length === 0 && (
                      <p className="text-xs text-muted-foreground">No transactions found for selected customer.</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
