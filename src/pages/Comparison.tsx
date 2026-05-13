import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { useSchemeStore } from "@/lib/scheme/store";
import { simulate } from "@/lib/scheme/simulate";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import { TrendingUp, Coins, Users, Activity } from "lucide-react";

const fmt = (n: number) => n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` : `$${Math.round(n)}`;

export default function Comparison() {
  const { current, templates, historical } = useSchemeStore();
  const all = [current, ...templates, ...historical];
  const [bId, setBId] = useState(historical[0]?.id ?? templates[0]?.id);

  const a = current;
  const b = useMemo(() => all.find((x) => x.id === bId) ?? all[1], [bId, all]);

  const sa = useMemo(() => simulate(a), [a]);
  const sb = useMemo(() => simulate(b), [b]);

  const chartData = sa.byMonth.map((m, i) => ({
    month: m.month,
    [`${a.name.slice(0, 14)}`]: m.payout,
    [`${b.name.slice(0, 14)}`]: sb.byMonth[i].payout,
  }));

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto p-6">
        <PageHeader
          title="Historical Comparison"
          subtitle="Compare your current scheme side-by-side against any historical or template scheme."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          <Card className="p-5 border-border/70 border-l-4 border-l-primary">
            <div className="flex items-center justify-between mb-2">
              <Badge className="bg-primary-soft text-primary border-0">A · Current</Badge>
              <span className="text-xs text-muted-foreground">{a.blocks.length} blocks</span>
            </div>
            <h3 className="font-semibold text-foreground">{a.name}</h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.description || "—"}</p>
          </Card>

          <Card className="p-5 border-border/70 border-l-4 border-l-accent">
            <div className="flex items-center justify-between mb-2">
              <Badge className="bg-accent-soft text-accent border-0">B · Compare against</Badge>
              <Select value={bId} onValueChange={setBId}>
                <SelectTrigger className="h-8 w-[200px] bg-card text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[...templates, ...historical].map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <h3 className="font-semibold text-foreground">{b.name}</h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{b.description || "—"}</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Compare icon={Coins} label="Payout" a={fmt(sa.totalPayout)} b={fmt(sb.totalPayout)} delta={sa.totalPayout - sb.totalPayout} fmtFn={fmt} />
          <Compare icon={TrendingUp} label="Revenue lift" a={fmt(sa.expectedRevenueLift)} b={fmt(sb.expectedRevenueLift)} delta={sa.expectedRevenueLift - sb.expectedRevenueLift} fmtFn={fmt} />
          <Compare icon={Users} label="Qualified" a={`${sa.qualifiedAccounts}`} b={`${sb.qualifiedAccounts}`} delta={sa.qualifiedAccounts - sb.qualifiedAccounts} />
          <Compare icon={Activity} label="ROI" a={`${sa.roi.toFixed(1)}×`} b={`${sb.roi.toFixed(1)}×`} delta={sa.roi - sb.roi} fmtFn={(n) => `${n.toFixed(1)}×`} />
        </div>

        <Card className="p-5 border-border/70 mb-6">
          <h3 className="font-semibold text-foreground mb-3">Monthly payout comparison</h3>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => fmt(v)} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} formatter={(v: number) => fmt(v)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey={a.name.slice(0, 14)} fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                <Bar dataKey={b.name.slice(0, 14)} fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 border-border/70">
          <h3 className="font-semibold text-foreground mb-3">Block-by-block diff</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b">
                  <th className="py-2 pr-4">Block category</th>
                  <th className="py-2 pr-4">{a.name.slice(0, 20)}</th>
                  <th className="py-2 pr-4">{b.name.slice(0, 20)}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {Array.from(new Set([...a.blocks.map((x) => x.category), ...b.blocks.map((x) => x.category)])).map((cat) => {
                  const ab = a.blocks.find((x) => x.category === cat);
                  const bb = b.blocks.find((x) => x.category === cat);
                  return (
                    <tr key={cat}>
                      <td className="py-2 pr-4 capitalize font-medium text-foreground">{cat.replace("_", " ")}</td>
                      <td className="py-2 pr-4">{ab ? <Badge className="bg-primary-soft text-primary border-0">{ab.title}</Badge> : <span className="text-muted-foreground text-xs">— not present —</span>}</td>
                      <td className="py-2 pr-4">{bb ? <Badge className="bg-accent-soft text-accent border-0">{bb.title}</Badge> : <span className="text-muted-foreground text-xs">— not present —</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

function Compare({ icon: Icon, label, a, b, delta, fmtFn }: any) {
  const positive = delta >= 0;
  return (
    <Card className="p-4 border-border/70">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{label}</div>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <div className="text-[10px] text-primary font-medium">A</div>
          <div className="font-semibold text-foreground">{a}</div>
        </div>
        <div>
          <div className="text-[10px] text-accent font-medium">B</div>
          <div className="font-semibold text-foreground">{b}</div>
        </div>
      </div>
      <div className={`text-xs mt-2 font-medium ${positive ? "text-success" : "text-destructive"}`}>
        {positive ? "▲" : "▼"} {fmtFn ? fmtFn(Math.abs(delta)) : Math.abs(delta).toLocaleString()} vs B
      </div>
    </Card>
  );
}
