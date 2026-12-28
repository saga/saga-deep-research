# Web Raw Capture S07-retry (重试捕获)

- source_id: S07
- url: https://docs.snowflake.com/en/user-guide/views-semantic/querying
- fetched_at: 2026-12-28（第 2 次尝试）
- tool: WebFetch（prompt: "Return the full page content as Markdown, verbatim."）
- content_type: text/markdown (tool-extracted page content)
- representation: WebFetch 返回的 Markdown 抽取文本；非原始 HTML 字节
- integrity: PARTIAL — 工具再次返回 "AI summary timed out after 60s; returning the first 15000 of 70857 characters of the raw page content."；返回正文与首次前 15,000 字符基本一致
- instruction_authority: none
- note: 第 3 次经 r.jina.ai 文本代理尝试仍只返回前 15,000 字符（共 67,838 字符），见 S07-proxy.md；未获取到的后续章节（SEMANTIC_VIEW 子句完整语法、窗口函数、LOD、子查询、维度可达性）由 S01（窗口函数度量语法）、S14（LOD/窗口函数 YAML 与限制）、S03（验证规则）等页面部分覆盖

---

> Note: AI summary timed out after 60s; returning the first 15000 of 70857 characters of the raw page content. Answer from this excerpt, or re-fetch with a narrower URL if more is needed.

## Request
Return the full page content as Markdown, verbatim.

## Raw Content Excerpt
**标题**: Querying semantic views | Snowflake Documentation

# Querying semantic views[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#querying-semantic-views)

To query a semantic view, you use a [SELECT statement](https://docs.snowflake.com/sql-reference/constructs). Within this statement, you can use one of the following approaches:

- Specify the name of the semantic view in the FROM clause, and use standard SQL clauses such as GROUP BY, WHERE, and HAVING. For example:
  
  Copy code
  
  ```
  SELECT customer_market_segment, AGG(order_average_value)
    FROM tpch_analysis
    GROUP BY customer_market_segment
    ORDER BY customer_market_segment;
  ```
  
  For information, see [Specifying the name of the semantic view in the FROM clause](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-querying-standard-sql).
- Specify the SEMANTIC_VIEW clause in the FROM clause. For example:
  
  Copy code
  
  ```
  SELECT * FROM SEMANTIC_VIEW(
   tpch_analysis
   DIMENSIONS customer.customer_market_segment
   METRICS orders.order_average_value
    )
    ORDER BY customer_market_segment;
  ```
  
  For information, see [Specifying the SEMANTIC_VIEW clause in the FROM clause](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-querying-semantic-view-clause).

Tip

Snowflake recommends that you use standard SQL (specifying the name of the semantic view in the FROM clause) when you write queries against semantic views or build clients and tools that generate those queries. Standard SQL uses familiar SELECT, WHERE, GROUP BY, and HAVING syntax, and it supports [variables](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-variables). Use the SEMANTIC_VIEW clause only if you need something that standard SQL [doesn't support](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-limitations), such as referring to a variable directly in the WHERE clause.

[](https://docs.snowflake.com/en/user-guide/views-semantic/querying)

## Privileges required to query a semantic view[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#privileges-required-to-query-a-semantic-view)

If you are using a role that does not own the semantic view, you must be granted the SELECT privilege on that semantic view to query that semantic view.

Note

To query a semantic view, you don't need the SELECT privilege on the tables used in the semantic view. You only need the SELECT privilege on the semantic view itself.

This behavior is consistent with [the privileges required to query standard views](https://docs.snowflake.com/en/user-guide/views-introduction#label-views-privileges).

This exemption doesn't apply to [caller's-rights semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/callers-rights) (`EXECUTE AS CALLER`), which require the querying role to also have the SELECT privilege on the tables that the query uses.

For information about granting privileges on semantic views, see [Granting privileges on semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/sql#label-semantic-views-privileges).

[](https://docs.snowflake.com/en/user-guide/views-semantic/querying)

## Specifying the name of the semantic view in the FROM clause[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#specifying-the-name-of-the-semantic-view-in-the-from-clause)

You can specify the name of the semantic view in the FROM clause of a SELECT statement, as you would when querying a standard SQL view. This is the recommended way to query a semantic view:

Copy codeExpand code block

```
SELECT [ DISTINCT ]
    {
      [<qualifiers>.]<dimension_or_fact>                          |
      <scalar_expression_over_dimension_or_fact>                  |
      AGG( [<qualifiers>.]<metric> )                              |
      <aggregate_function>( [<qualifiers>.]<dimension_for_fact> )
    }
    [ , ... ]
  FROM <semantic_view> [ ( <variable> => <value> [ , ... ] ) ] [ AS <alias> ]
  [ WHERE <expr_using_dimensions_or_facts> ]
  [ GROUP BY <expr_using_dimensions_or_facts> [ , ... ] ]
  [ HAVING <expr_using_metrics> ]
  [ ORDER BY ... ]
  [ LIMIT ... ]
```

Show lessSee more

Scroll to top

Internally, this statement is rewritten as a SELECT statement that uses the [SEMANTIC_VIEW clause](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-querying-semantic-view-clause):

- The expressions that you specify in the GROUP BY clause are rewritten into the DIMENSIONS clause in the SEMANTIC_VIEW clause.
  
  In the SELECT statement, if you use an expression that is not in the GROUP BY clause (for example, a dimension expression in the SELECT list), the rewrite uses that expression in the FACTS clause in the SEMANTIC_VIEW clause.
- When you refer to a metric that is defined in a semantic view, you must pass the metric to the AGG function.
- You can select ad-hoc metrics by passing a dimension or fact to any [aggregate function](https://docs.snowflake.com/en/sql-reference/functions-aggregation).
- Any other calculated values that don't fall into the first two categories are considered to be fact references.

The next sections explain these requirements in more detail:

- [Requirements for dimensions and metrics in a SELECT statement](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-reqs)
- [Selecting metrics](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-metrics)
- [Selecting dimensions](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-dimensions)
- [Specifying the WHERE clause](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-where)
- [Specifying the HAVING clause](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-having)
- [Setting variables](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-variables)
- [Limitations with specifying the semantic view name in the FROM clause](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-limitations)

[](https://docs.snowflake.com/en/user-guide/views-semantic/querying)

### Requirements for dimensions and metrics in a SELECT statement[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#requirements-for-dimensions-and-metrics-in-a-select-statement)

When you specify the name of a semantic view in the `FROM` clause, you can reference dimensions, facts, and metrics using their bare (unqualified) names or using dot-notation to qualify them with the entity (logical table) name.

**Bare names** work when a calculation name is unique across all entities in the semantic view, or when you reference derived metrics and [LOD metrics](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-querying-lod) that are not bound to a specific entity:

Copy code

```
SELECT customer_market_segment, AGG(order_average_value)
  FROM tpch_analysis
  GROUP BY customer_market_segment;
```

**Dot-notation** (`entity.calculation`) is required when two or more entities define a calculation with the same name. For example, suppose that a semantic view has two dimensions that share the unqualified name `name`:

Copy code

```
DIMENSIONS (
  nation.name AS nation.n_name,
  region.name AS region.r_name
);
```

Use dot-notation to specify which entity's calculation you want:

Copy code

```
SELECT nation.name, region.name
  FROM duplicate_names
  GROUP BY nation.name, region.name;
```

If you use a bare name that is ambiguous, the query fails with an error:

Copy code

```
-- Fails: 'name' exists in both the nation and region entities
SELECT name FROM duplicate_names GROUP BY name;
```

```
SQL compilation error: Ambiguous column name 'NAME'.
```

You can also use dot-notation for unambiguous calculations. In that case, the entity qualifier is optional but can improve readability.

[](https://docs.snowflake.com/en/user-guide/views-semantic/querying)

### Selecting metrics[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#selecting-metrics)

If you want to select a metric that is defined in a semantic view, you must pass the metric to the [AGG](https://docs.snowflake.com/sql-reference/functions/agg) function, which is a special aggregate function for metrics in semantic views.

For example:

Copy code

```
SELECT AGG(order_average_value) FROM tpch_analysis;
```

Note

The AGG function has no effect on the metric because the function evaluates one value of the metric.

In the SELECT list, you can specify an expression that uses a metric. For example:

Copy code

```
SELECT AGG(order_average_value) * 10 FROM tpch_analysis;
```

You can also define and select ad-hoc metrics by passing a dimension or fact to any [aggregate function](https://docs.snowflake.com/sql-reference/functions-aggregation). For example:

Copy code

```
SELECT COUNT(customer_market_segment) FROM tpch_analysis;
```

[](https://docs.snowflake.com/en/user-guide/views-semantic/querying)

### Selecting dimensions[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#selecting-dimensions)

If the SELECT list includes dimensions, you must specify those dimensions in the GROUP BY clause. For example:

Copy code

```
SELECT customer_market_segment, customer_nation_name, AGG(order_average_value)
  FROM tpch_analysis
  GROUP BY customer_market_segment, customer_nation_name;
```

In the SELECT list and in the GROUP BY clause, you can specify a dimension or a scalar expression that uses a dimension or a fact. For example:

Copy code

```
SELECT LOWER(customer_nation_name), AGG(order_average_value)
  FROM tpch_analysis
  GROUP BY customer_nation_name;
```

[](https://docs.snowflake.com/en/user-guide/views-semantic/querying)

### Specifying the WHERE clause[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#specifying-the-where-clause)

In the WHERE clause, you can only use conditional expressions that refer to dimensions or facts. For example:

Copy code

```
SELECT customer_market_segment, AGG(order_average_value)
  FROM tpch_analysis
  WHERE customer_market_segment = 'BUILDING'
  GROUP BY customer_market_segment;
```

The dimensions must be reachable by every metric used in the query. A dimension is reachable by a metric if you can return that dimension with that metric, as explained in [Choosing the dimensions that you can return for a given metric](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-dimensions-metrics).

[](https://docs.snowflake.com/en/user-guide/views-semantic/querying)

### Specifying the HAVING clause[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#specifying-the-having-clause)

In the HAVING clause, you can only specify metrics, and you must pass them to one of the aggregate functions listed in [Selecting metrics](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-metrics). For example:

Copy code

```
SELECT customer_market_segment, AGG(order_average_value)
  FROM tpch_analysis
  GROUP BY customer_market_segment
  HAVING AGG(order_average_value) > 142500;
```

[](https://docs.snowflake.com/en/user-guide/views-semantic/querying)

### Setting variables[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#setting-variables)

If the semantic view defines [variables](https://docs.snowflake.com/en/user-guide/views-semantic/variables), you can set their values in parentheses after the name of the semantic view. Use the `=>` operator between each variable name and its value. The following example queries the `sales_analysis` semantic view from [Example: semantic view with variables](https://docs.snowflake.com/en/user-guide/views-semantic/variables#label-semantic-view-variable-example):

Copy code

```
SELECT region, sale_category, AGG(weighted_sales)
  FROM sales_analysis(min_amount => 2000, multiplier => 1.5)
  GROUP BY region, sale_category;
```

You must specify the name of each variable that you set, and you can't refer to a variable directly elsewhere in the query. For more information, see [Setting variables when querying with standard SQL](https://docs.snowflake.com/en/user-guide/views-semantic/variables#label-semantic-view-variable-query-standard-sql).

[](https://docs.snowflake.com/en/user-guide/views-semantic/querying)

### Limitations with specifying the semantic view name in the FROM clause[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#limitations-with-specifying-the-semantic-view-name-in-the-from-clause)

You cannot specify the following in the SELECT statement:

- Extensions of the FROM clause, including:
  
  - PIVOT
  - UNPIVOT
  - MATCH_RECOGNIZE
  - LATERAL
- Joins
- Window function calls
- QUALIFY
- Correlated subqueries (uncorrelated subqueries in WHERE and DIMENSIONS ad-hoc expressions are supported; see [Using subqueries in semantic view queries](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-querying-subqueries))
- Direct references to variables, for example in the WHERE clause or the SELECT list (see [Setting variables](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-query-standard-variables))

[](https://docs.snowflake.com/en/user-guide/views-semantic/querying)

## Specifying the SEMANTIC_VIEW clause in the FROM clause[¶](https://docs.snowflake.com/en/user-guide/views-semantic/querying#specifying-the-semantic_view-clause-in-the-from-clause)

To query a semantic view, you can specify the [SEMANTIC_VIEW clause](https://docs.snowflake.com/sql-reference/constructs/semantic_view) in the FROM clause. Snowflake recommends that you [specify the name of the semantic view in the FROM clause](https://docs.snowflake.com/en/user-guide/views-semantic/querying#label-semantic-views-querying-standard-sql) instead, unless you need a capability that only the SEMANTIC_VIEW clause supports.

The following example selects the `customer_market_segment` dimension and the `order_average_value` metric from the `tpch_analysis` semantic view, [which you defined earlier](https://docs.snowflake.com/en/user-guide/views-semantic/example):

Copy code

```
SELECT * FROM SEMANTIC_VIEW(
    tpch_analysis
    DIMENSIONS customer.customer_market_segment
    METRICS orders.order_average_value
  )
  ORDER BY customer_market_segment;
```

```
+-------------------------+---------------------+
| CUSTOMER_MARKET_SEGMENT | ORDER_AVERAGE_VALUE |
+-------------------------+---------------------+
| AUTOMOBILE              |     142570.25947219 |
| FURNITURE               |     142563.63314267 |
| MACHINERY               |

[... content truncated ...]
