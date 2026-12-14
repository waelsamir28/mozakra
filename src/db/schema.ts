import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

const createdAt = () => integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`);

export const educationalStages = sqliteTable("educational_stages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").default(0),
});

export const grades = sqliteTable(
  "grades",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    stageId: integer("stage_id").notNull().references(() => educationalStages.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    sortOrder: integer("sort_order").default(0),
  },
  (t) => [index("grades_stage_idx").on(t.stageId)],
);

export const subjects = sqliteTable("subjects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  stageId: integer("stage_id").notNull().references(() => educationalStages.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").default(0),
});

export const books = sqliteTable(
  "books",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    stageId: integer("stage_id").notNull().references(() => educationalStages.id, { onDelete: "restrict" }),
    gradeId: integer("grade_id").notNull().references(() => grades.id, { onDelete: "restrict" }),
    subjectId: integer("subject_id").notNull().references(() => subjects.id, { onDelete: "restrict" }),
    academicYear: text("academic_year").default("2025/2026"),
    solved: integer("solved", { mode: "boolean" }).default(false),
    colorPrint: integer("color_print", { mode: "boolean" }).default(false),
    booklet: integer("booklet", { mode: "boolean" }).default(false),
    description: text("description"),
    printNotes: text("print_notes"),
    pageCount: integer("page_count").default(0),
    cover: text("cover"),
    thumbnail: text("thumbnail"),
    fileName: text("file_name"),
    filePath: text("file_path"),
    fileSize: integer("file_size").default(0),
    fixedPrice: text("fixed_price"),
    printCount: integer("print_count").default(0),
    favorite: integer("favorite", { mode: "boolean" }).default(false),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (t) => [index("books_grade_idx").on(t.gradeId)],
);

export const bookParts = sqliteTable(
  "book_parts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookId: integer("book_id").notNull().references(() => books.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    startPage: integer("start_page").default(1),
    endPage: integer("end_page").default(1),
    binding: text("binding").default("small"),
    mode: text("mode").default("bw"),
    duplex: integer("duplex", { mode: "boolean" }).default(true),
    notes: text("notes"),
    customPrice: text("custom_price"),
    fileName: text("file_name"),
    filePath: text("file_path"),
    pageCount: integer("page_count").default(0),
    sheets: integer("sheets").default(0),
    sortOrder: integer("sort_order").default(0),
    createdAt: createdAt(),
  },
  (t) => [index("book_parts_book_idx").on(t.bookId)],
);

export const pdfVersions = sqliteTable(
  "pdf_versions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookId: integer("book_id").notNull().references(() => books.id, { onDelete: "cascade" }),
    version: integer("version").default(1),
    fileName: text("file_name"),
    filePath: text("file_path"),
    fileSize: integer("file_size").default(0),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("pdf_versions_book_idx").on(t.bookId)],
);

export const orders = sqliteTable(
  "orders",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderNo: text("order_no").notNull().unique(),
    status: text("status").default("new"),
    subtotal: text("subtotal").default("0"),
    discountPct: text("discount_pct").default("0"),
    discountAmount: text("discount_amount").default("0"),
    total: text("total").default("0"),
    materialCost: text("material_cost").default("0"),
    profit: text("profit").default("0"),
    paymentStatus: text("payment_status").default("unpaid"),
    notes: text("notes"),
    createdAt: createdAt(),
    confirmedAt: integer("confirmed_at", { mode: "timestamp_ms" }),
  },
  (t) => [index("orders_created_idx").on(t.createdAt)],
);

export const orderItems = sqliteTable(
  "order_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    bookId: integer("book_id").references(() => books.id, { onDelete: "set null" }),
    partId: integer("part_id").references(() => bookParts.id, { onDelete: "set null" }),
    label: text("label").notNull(),
    subject: text("subject"),
    qty: integer("qty").default(1),
    sheets: integer("sheets").default(0),
    mode: text("mode").default("bw"),
    binding: text("binding").default("small"),
    unitPrice: text("unit_price").default("0"),
    lineTotal: text("line_total").default("0"),
  },
  (t) => [index("order_items_order_idx").on(t.orderId), index("order_items_book_idx").on(t.bookId)],
);

export const sales = sqliteTable(
  "sales",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: integer("order_id").notNull().unique().references(() => orders.id, { onDelete: "cascade" }),
    amount: text("amount").default("0"),
    discount: text("discount").default("0"),
    materialCost: text("material_cost").default("0"),
    grossProfit: text("gross_profit").default("0"),
    createdAt: createdAt(),
  },
);

export const printingOperations = sqliteTable(
  "printing_operations",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookId: integer("book_id").references(() => books.id, { onDelete: "set null" }),
    partId: integer("part_id").references(() => bookParts.id, { onDelete: "set null" }),
    label: text("label").notNull(),
    pages: integer("pages").default(0),
    sheets: integer("sheets").default(0),
    mode: text("mode").default("bw"),
    binding: text("binding").default("small"),
    cost: text("cost").default("0"),
    status: text("status").default("prepared"),
    printer: text("printer"),
    notes: text("notes"),
    createdAt: createdAt(),
    confirmedAt: integer("confirmed_at", { mode: "timestamp_ms" }),
  },
  (t) => [index("printing_created_idx").on(t.createdAt)],
);

export const materials = sqliteTable("materials", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  category: text("category").default("paper"),
  unit: text("unit").default("unit"),
  stock: text("stock").default("0"),
  minStock: text("min_stock").default("0"),
  unitCost: text("unit_cost").default("0"),
});

export const inventoryTransactions = sqliteTable(
  "inventory_transactions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    materialId: integer("material_id").notNull().references(() => materials.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    qty: text("qty").notNull(),
    cost: text("cost").default("0"),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("inv_txn_material_idx").on(t.materialId)],
);

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const activityLogs = sqliteTable("activity_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  action: text("action").notNull(),
  entity: text("entity"),
  detail: text("detail"),
  createdAt: createdAt(),
});

export const favorites = sqliteTable(
  "favorites",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookId: integer("book_id").notNull().unique().references(() => books.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
);
