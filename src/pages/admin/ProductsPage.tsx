import { AdminLayout } from "@/components/admin/AdminLayout";
import { products } from "@/data/products";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function ProductsPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-display font-bold text-foreground">Products</h1>
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Badge</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium text-foreground">{p.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">
                      {p.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-foreground">
                    ${p.price.toFixed(2)}
                    {p.originalPrice && (
                      <span className="ml-2 text-muted-foreground line-through text-xs">
                        ${p.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-yellow-400">⭐ {p.rating}</TableCell>
                  <TableCell>
                    {p.badge ? (
                      <Badge className="bg-primary/20 text-primary border-primary/30">
                        {p.badge}
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminLayout>
  );
}
