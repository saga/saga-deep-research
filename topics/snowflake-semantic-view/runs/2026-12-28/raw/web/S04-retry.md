# Web Raw Capture S04-retry (重试捕获)

- source_id: S04
- url: https://docs.snowflake.com/en/user-guide/views-semantic/sql
- fetched_at: 2026-12-28（第 2 次尝试）
- tool: WebFetch（prompt: "Return the full page content as Markdown, verbatim."）
- content_type: text/markdown (tool-extracted page content)
- representation: WebFetch 返回的 Markdown 抽取文本；非原始 HTML 字节
- integrity: PARTIAL — 工具再次返回 "AI summary timed out after 60s; returning the first 15000 of 99617 characters of the raw page content."（首次为 99717 字符，页面长度略有变化）；返回正文与首次前 15,000 字符基本一致
- instruction_authority: none
- note: 未获取到的后续章节（range join、派生指标、多关系路径、非可加度量、private、Cortex Search 维度、composable）由 S01（语法）、S03（验证规则）、S14（YAML 规范）、S13（过滤器）、S15（自定义指令）、S20（composable）等已完整捕获的页面覆盖

---

> Note: AI summary timed out after 60s; returning the first 15000 of 99617 characters of the raw page content. Answer from this excerpt, or re-fetch with a narrower URL if more is needed.

## Request
Return the full page content as Markdown, verbatim.

## Raw Content Excerpt
**标题**: Using SQL commands to create and manage semantic views | Snowflake Documentation

# Using SQL commands to create and manage semantic views[¶](https://docs.snowflake.com/en/user-guide/views-semantic/sql#using-sql-commands-to-create-and-manage-semantic-views)

This topic explains how to use DDL (SQL) commands to create and manage [semantic views](https://docs.snowflake.com/user-guide/views-semantic/overview). For a comparison of DDL and YAML authoring approaches, see [Choosing between YAML and DDL for semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/yaml-vs-ddl).

The following commands are covered:

- [CREATE SEMANTIC VIEW](https://docs.snowflake.com/sql-reference/sql/create-semantic-view)
- [ALTER SEMANTIC VIEW](https://docs.snowflake.com/sql-reference/sql/alter-semantic-view)
- [DESCRIBE SEMANTIC VIEW](https://docs.snowflake.com/sql-reference/sql/desc-semantic-view)
- [DROP SEMANTIC VIEW](https://docs.snowflake.com/sql-reference/sql/drop-semantic-view)
- [SHOW SEMANTIC VIEWS](https://docs.snowflake.com/sql-reference/sql/show-semantic-views)
- [SHOW SEMANTIC DIMENSIONS](https://docs.snowflake.com/sql-reference/sql/show-semantic-dimensions)
- [SHOW SEMANTIC DIMENSIONS FOR METRIC](https://docs.snowflake.com/sql-reference/sql/show-semantic-dimensions-for-metric)
- [SHOW SEMANTIC FACTS](https://docs.snowflake.com/sql-reference/sql/show-semantic-facts)
- [SHOW SEMANTIC METRICS](https://docs.snowflake.com/sql-reference/sql/show-semantic-metrics)

This topic also explains how to call the following stored procedure and function to create a semantic view from a [YAML specification](https://docs.snowflake.com/en/user-guide/views-semantic/semantic-view-yaml-spec) and get the specification for a semantic view:

- [SYSTEM$CREATE_SEMANTIC_VIEW_FROM_YAML](https://docs.snowflake.com/sql-reference/stored-procedures/system_create_semantic_view_from_yaml)
- [SYSTEM$READ_YAML_FROM_SEMANTIC_VIEW](https://docs.snowflake.com/sql-reference/functions/system_read_yaml_from_semantic_view)

[](https://docs.snowflake.com/en/user-guide/views-semantic/sql)

## Privileges required to create or replace a semantic view[¶](https://docs.snowflake.com/en/user-guide/views-semantic/sql#privileges-required-to-create-or-replace-a-semantic-view)

To create or replace a semantic view, you must use a role with the following privileges:

- CREATE SEMANTIC VIEW on the schema where you are creating the semantic view.
- USAGE on the database and schema where you are creating the semantic view.
- SELECT on the tables and views used in the semantic view.
- REFERENCES on each semantic view that the semantic view imports by using the `IMPORTS` clause.

For information about the privileges required to query a semantic view, see [Privileges required to query a semantic view](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-privileges-select).

[](https://docs.snowflake.com/en/user-guide/views-semantic/sql)

## Creating a semantic view by using the CREATE SEMANTIC VIEW command[¶](https://docs.snowflake.com/en/user-guide/views-semantic/sql#creating-a-semantic-view-by-using-the-create-semantic-view-command)

To create a semantic view, use the [CREATE SEMANTIC VIEW](https://docs.snowflake.com/sql-reference/sql/create-semantic-view) command.

Note

To create a semantic view from a [YAML specification](https://docs.snowflake.com/en/user-guide/views-semantic/semantic-view-yaml-spec), call the [SYSTEM$CREATE_SEMANTIC_VIEW_FROM_YAML](https://docs.snowflake.com/sql-reference/stored-procedures/system_create_semantic_view_from_yaml) stored procedure.

The semantic view must be valid. See [How Snowflake validates semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/validation-rules).

The following example uses the [TPC-H sample data](https://docs.snowflake.com/en/user-guide/sample-data-tpch) available in Snowflake. This data set contains tables that represent a simplified business scenario with customers, orders, and line items.

The example creates a semantic view named `tpch_rev_analysis`, using the tables in the TPC-H data set. The semantic view defines:

- Three logical tables (`orders`, `customers`, and `line_items`).
- A relationship between the `orders` and `customers` tables.
- A relationship between the `line_items` and `orders` tables.
- Facts that will be used to calculate metrics.
- Dimensions for the customer name, the order date, and the year in which the order was placed.
- Metrics for the average value of an order and the average number of line items in an order.

[](https://docs.snowflake.com/en/user-guide/views-semantic/sql)

Copy codeExpand code block

```
CREATE SEMANTIC VIEW tpch_rev_analysis

  TABLES (
    orders AS SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.ORDERS
      PRIMARY KEY (o_orderkey)
      WITH SYNONYMS ('sales orders')
      COMMENT = 'All orders table for the sales domain',
    customers AS SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.CUSTOMER
      PRIMARY KEY (c_custkey)
      COMMENT = 'Main table for customer data',
    line_items AS SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.LINEITEM
      PRIMARY KEY (l_orderkey, l_linenumber)
      COMMENT = 'Line items in orders'
  )

  RELATIONSHIPS (
    orders_to_customers AS
      orders (o_custkey) REFERENCES customers,
    line_item_to_orders AS
      line_items (l_orderkey) REFERENCES orders
  )

  FACTS (
    line_items.line_item_id AS CONCAT(l_orderkey, '-', l_linenumber),
    orders.count_line_items AS COUNT(line_items.line_item_id),
    line_items.discounted_price AS l_extendedprice * (1 - l_discount)
      COMMENT = 'Extended price after discount'
  )

  DIMENSIONS (
    customers.customer_name AS customers.c_name
      WITH SYNONYMS = ('customer name')
      COMMENT = 'Name of the customer',
    orders.order_date AS o_orderdate
      COMMENT = 'Date when the order was placed',
    orders.order_year AS YEAR(o_orderdate)
      COMMENT = 'Year when the order was placed'
  )

  METRICS (
    customers.customer_count AS COUNT(c_custkey)
      COMMENT = 'Count of number of customers',
    orders.order_average_value AS AVG(orders.o_totalprice)
      COMMENT = 'Average order value across all orders',
    orders.average_line_items_per_order AS AVG(orders.count_line_items)
      COMMENT = 'Average number of line items per order'
  )

  COMMENT = 'Semantic view for revenue analysis';
```

Show lessSee more

Scroll to top

The next sections explain this example in more detail:

- [Defining the logical tables](https://docs.snowflake.com/en/user-guide/views-semantic/sql#defining-the-logical-tables)
- [Identifying the relationships between logical tables](https://docs.snowflake.com/en/user-guide/views-semantic/sql#identifying-the-relationships-between-logical-tables)
- [Using a date, time, timestamp, or numeric range to join logical tables](https://docs.snowflake.com/en/user-guide/views-semantic/sql#using-a-date-time-timestamp-or-numeric-range-to-join-logical-tables)
- [Joining logical tables that contain ranges of values](https://docs.snowflake.com/en/user-guide/views-semantic/sql#joining-logical-tables-that-contain-ranges-of-values)
- [Defining facts, dimensions, and metrics](https://docs.snowflake.com/en/user-guide/views-semantic/sql#defining-facts-dimensions-and-metrics)
- [Defining a dimension that uses a Cortex Search Service](https://docs.snowflake.com/en/user-guide/views-semantic/sql#defining-a-dimension-that-uses-a-cortex-search-service)
- [Defining derived metrics](https://docs.snowflake.com/en/user-guide/views-semantic/sql#defining-derived-metrics)
- [Specifying the relationship for a metric when multiple relationship paths exist](https://docs.snowflake.com/en/user-guide/views-semantic/sql#specifying-the-relationship-for-a-metric-when-multiple-relationship-paths-exist)
- [Identifying the dimensions that should be non-additive for a metric](https://docs.snowflake.com/en/user-guide/views-semantic/sql#identifying-the-dimensions-that-should-be-non-additive-for-a-metric)
- [Marking a fact or metric as private](https://docs.snowflake.com/en/user-guide/views-semantic/sql#marking-a-fact-or-metric-as-private)
- [Providing custom instructions for Cortex Analyst](https://docs.snowflake.com/en/user-guide/views-semantic/sql#providing-custom-instructions-for-cortex-analyst)
- [Building a semantic view from other semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/sql#building-a-semantic-view-from-other-semantic-views)

Note

For a full example, see [Example of using SQL to create a semantic view](https://docs.snowflake.com/en/user-guide/views-semantic/example).

[](https://docs.snowflake.com/en/user-guide/views-semantic/sql)

### Defining the logical tables[¶](https://docs.snowflake.com/en/user-guide/views-semantic/sql#defining-the-logical-tables)

In the [CREATE SEMANTIC VIEW](https://docs.snowflake.com/sql-reference/sql/create-semantic-view) command, use the TABLES clause to define the logical tables in the view. In this clause, you can:

- Specify the physical table name and an optional alias, or specify a [SQL query as the logical table](https://docs.snowflake.com/en/user-guide/views-semantic/inline-view).
- Identify the following columns in the logical table:
  
  - Columns that serve as primary keys.
  - Columns that contain unique values (other than the primary key columns).
  
  You can use these columns to define relationships in this semantic view.
- Add synonyms for the table (for enhanced discoverability).
- Include a descriptive comment.

In the [example presented earlier](https://docs.snowflake.com/en/user-guide/views-semantic/sql#label-semantic-views-create-example), the `TABLES` clause defines three logical tables:

- An `orders` table containing the order information from the TPC-H `orders` table.
- A `customers` table containing the customer information from the TPC-H `customers` table.
- A `line_items` table containing the line items in orders from the TPC-H `lineitem` table.

The example uses the PRIMARY KEY clause to identify the columns to be used as primary keys for each logical table. Primary keys and unique values help determine the types of [relationships](https://docs.snowflake.com/en/user-guide/views-semantic/sql#label-semantic-views-create-relationships) between the tables (for example, many-to-one or one-to-one).

The example also provides synonyms and comments that describe the logical tables and make the data easier to discover.

Copy code

```
TABLES (
  orders AS SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.ORDERS
    PRIMARY KEY (o_orderkey)
    WITH SYNONYMS ('sales orders')
    COMMENT = 'All orders table for the sales domain',
  customers AS SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.CUSTOMER
    PRIMARY KEY (c_custkey)
    COMMENT = 'Main table for customer data',
  line_items AS SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.LINEITEM
    PRIMARY KEY (l_orderkey, l_linenumber)
    COMMENT = 'Line items in orders'
)
```

[](https://docs.snowflake.com/en/user-guide/views-semantic/sql)

### Identifying the relationships between logical tables[¶](https://docs.snowflake.com/en/user-guide/views-semantic/sql#identifying-the-relationships-between-logical-tables)

In the [CREATE SEMANTIC VIEW](https://docs.snowflake.com/sql-reference/sql/create-semantic-view) command, use the RELATIONSHIPS clause to identify the relationships between the tables in the view. For each relationship, you specify:

- An optional name for the relationship.
- The name of the logical table containing the foreign key.
- The columns in that table that define the foreign key.
- The name of the logical table containing the primary key or columns with unique values.
- The columns in that table that define the primary key or that contain unique values.
  
  - If you already specified PRIMARY KEY for the logical table in the TABLES clause, you don't need to specify the primary key column in the relationship.
  - If there is a single UNIQUE keyword for the logical table in the TABLES clause, you don't need to specify the corresponding columns in the relationship.
  
  You can also specify a date, time, timestamp, or numeric column, if you want to [join the columns on a range](https://docs.snowflake.com/en/user-guide/views-semantic/sql#label-semantic-views-create-relationships-asof).
  
  If the referenced columns aren't a primary key or unique key, the relationship is a [direct many-to-many relationship](https://docs.snowflake.com/en/user-guide/views-semantic/sql#label-semantic-views-many-to-many-direct).

In the [example presented earlier](https://docs.snowflake.com/en/user-guide/views-semantic/sql#label-semantic-views-create-example), the `RELATIONSHIPS` clause specifies two relationships:

- A relationship between the `orders` and `customers` tables. In the `orders` table, `o_custkey` is the foreign key that refers to the primary key in the `customers` table (`c_custkey`).
- A relationship between the `line_items` and `orders` tables. In the `line_items` table, `l_orderkey` is the foreign key that refers to the primary key in the `orders` table (`o_orderkey`).

```
RELATIONSHIPS (
  orders_to_customers AS
    orders (o_custkey) REFERENCES customers (c_custkey),
  line_item_to_orders AS
    line_items (l_orderkey) REFERENCES orders (o_orderkey)
)
```

[](https://docs.snowflake.com/en/user-guide/views-semantic/sql)

### Using a date, time, timestamp, or numeric range to join logical tables[¶](https://docs.snowflake.com/en/user-guide/views-semantic/sql#using-a-date-time-timestamp-or-numeric-range-to-join-logical-tables)

By default, when you specify a relationship between two logical tables, the tables are joined on an equality condition.

If you need to join two logical tables on a date, time, timestamp, or numeric range (where the values in a column of one table need to be in the same range as the values in a column of another table), you can specify the ASOF keyword with the column name in the REFERENCES clause:

```
RELATIONSHIPS(
  my_relationship AS
    logical_table_1(
      col_table_1
    )
    REFERENCES
    logical_table_2(
      ASOF col_table_2
    )
)
```

A query of the semantic view defined above produces an [ASOF JOIN](https://docs.snowflake.com/sql-reference/constructs/asof-join) that uses the `>=` comparison operator in the MATCH_CONDITION clause. This joins the two tables so that the values in `col_table_1` are greater than or equal to the values in `col_table_2`:

```
...
FROM logical_table_1 ASOF JOIN logical_table_2
  MATCH_CONDITION(
    logical_table_1.col_table_1 >= logical_table_2.col_table_2
  )
...
```

Note

No other comparison operator in the MATCH_CONDITION clause is supported.

You can use the ASOF keyword for columns of [the same types that you can use with ASOF JOIN](https://docs.snowflake.com/sql-reference/constructs/asof-join#label-asof-join-data-types).

Note

You can specify at most one ASOF keyword in the definition of a given relationship. You can specify this keyword before any column in the list.

For example, suppose that you have tables containing customer, customer ad

[... content truncated ...]
