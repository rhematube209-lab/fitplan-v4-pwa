"use client";

import React, { useMemo, useState } from "react";
import {
  Copy,
  Plus,
  RefreshCw,
  Share2,
  Trash2,
} from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Badge, Progress } from "@/components/ui/progress";
import { downloadFile } from "@/lib/utils";

const CATEGORIES = [
  "Proteins & Dairy",
  "Produce",
  "Grains & Legumes",
  "Supplements & Pantry",
  "Other",
];

export default function ShoppingPage() {
  const {
    dataset,
    toggleShoppingItem,
    addShoppingItem,
    updateShoppingItemPrice,
    deleteShoppingItem,
    regenerateShoppingFromMealPlan,
    resetShoppingWeek,
    showToast,
  } = useFitplan();

  const [itemName, setItemName] = useState("");
  const [itemQty, setItemQty] = useState("");
  const [itemCategory, setItemCategory] = useState(CATEGORIES[0]);
  const [itemPriceEtb, setItemPriceEtb] = useState("");

  const items = dataset.shoppingItems;
  const purchasedCount = items.filter((i) => i.purchased).length;
  const totalEstimatedEtb = useMemo(
    () => items.reduce((acc, i) => acc + (i.estimatedPriceEtb ?? 0), 0),
    [items]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, typeof items>();
    for (const item of items) {
      const arr = map.get(item.category) ?? [];
      arr.push(item);
      map.set(item.category, arr);
    }
    return Array.from(map.entries());
  }, [items]);

  const buildShareText = () =>
    items
      .map(
        (i) =>
          `${i.purchased ? "[x]" : "[ ]"} ${i.name} — ${i.quantity}${
            i.estimatedPriceEtb != null ? ` (~${i.estimatedPriceEtb} ETB)` : ""
          }`
      )
      .join("\n");

  const handleCopy = async () => {
    const txt = buildShareText();
    try {
      await navigator.clipboard.writeText(txt);
      showToast("Grocery list copied");
    } catch {
      downloadFile(txt, "fitplan-grocery-list.txt", "text/plain");
      showToast("Grocery list saved as text");
    }
  };

  const handleShare = async () => {
    const txt = buildShareText();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "FITPLAN Grocery List", text: txt });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopy();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">
            Shopping List
          </h1>
          <p className="text-xs text-[var(--fp-muted)]">
            Weekly grocery requirements & optional ETB budget tracking
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => regenerateShoppingFromMealPlan()}
        >
          <RefreshCw className="h-3.5 w-3.5" /> Sync from Meal Plan
        </Button>
      </div>

      {/* Overview & Actions */}
      <Card accentTop className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold">
              {purchasedCount} / {items.length} items purchased
            </div>
            <div className="text-xs text-[var(--fp-muted)] tabular-nums">
              Estimated weekly total:{" "}
              <strong>{totalEstimatedEtb.toLocaleString()} ETB</strong>
            </div>
          </div>
          <Badge>{Math.round(items.length ? (purchasedCount / items.length) * 100 : 0)}%</Badge>
        </div>
        <Progress
          value={items.length ? (purchasedCount / items.length) * 100 : 0}
        />
        <div className="grid grid-cols-3 gap-2">
          <Button size="sm" variant="secondary" onClick={handleCopy}>
            <Copy className="h-3.5 w-3.5" /> Copy
          </Button>
          <Button size="sm" variant="secondary" onClick={handleShare}>
            <Share2 className="h-3.5 w-3.5" /> Share
          </Button>
          <Button size="sm" variant="outline" onClick={resetShoppingWeek}>
            Uncheck all
          </Button>
        </div>
      </Card>

      {/* Add Custom Grocery Item */}
      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!itemName.trim()) return;
            addShoppingItem({
              name: itemName,
              quantity: itemQty || "1",
              category: itemCategory,
              estimatedPriceEtb: itemPriceEtb ? Number(itemPriceEtb) : null,
            });
            setItemName("");
            setItemQty("");
            setItemPriceEtb("");
          }}
          className="space-y-2.5"
        >
          <CardHeader className="mb-1">
            <CardTitle>Add custom item</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <Input
              required
              placeholder="Item (e.g. Shiro flour)"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
            />
            <Input
              placeholder="Qty (e.g. 500 g)"
              value={itemQty}
              onChange={(e) => setItemQty(e.target.value)}
            />
            <Select
              value={itemCategory}
              onChange={(e) => setItemCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <div className="flex gap-2">
              <Input
                type="number"
                min="0"
                placeholder="ETB"
                value={itemPriceEtb}
                onChange={(e) => setItemPriceEtb(e.target.value)}
              />
              <Button type="submit" size="icon" aria-label="Add grocery item">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {/* Grouped Shopping Items */}
      {grouped.map(([category, catItems]) => (
        <Card key={category}>
          <CardHeader className="mb-2">
            <CardTitle>{category}</CardTitle>
            <span className="text-xs text-[var(--fp-muted)]">
              {catItems.filter((i) => i.purchased).length}/{catItems.length}
            </span>
          </CardHeader>
          <div className="divide-y divide-[var(--fp-line)]">
            {catItems.map((item) => (
              <div
                key={item.id}
                className="py-2 flex items-center justify-between gap-2 text-xs"
              >
                <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.purchased}
                    onChange={() => toggleShoppingItem(item.id)}
                    className="h-4 w-4 accent-[var(--fp-accent)] shrink-0"
                  />
                  <span
                    className={`truncate ${
                      item.purchased
                        ? "line-through text-[var(--fp-muted)]"
                        : "font-semibold"
                    }`}
                  >
                    {item.name}
                  </span>
                </label>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[var(--fp-muted)] tabular-nums">
                    {item.quantity}
                  </span>
                  <Input
                    type="number"
                    min="0"
                    placeholder="ETB"
                    aria-label={`${item.name} price in ETB`}
                    value={item.estimatedPriceEtb ?? ""}
                    onChange={(e) =>
                      updateShoppingItemPrice(
                        item.id,
                        e.target.value ? Number(e.target.value) : null
                      )
                    }
                    className="w-20 min-h-[32px] text-xs px-2 py-1 text-right"
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => deleteShoppingItem(item.id)}
                    className="p-1.5 text-[var(--fp-danger)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
