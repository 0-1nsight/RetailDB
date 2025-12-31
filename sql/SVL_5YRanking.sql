DECLARE @ps_date Date = CONVERT(DATE, DATEADD(YEAR, DATEDIFF(YEAR, -1, CONVERT(DATE, GETDATE())) - 6, 0));
DECLARE @pe_date Date = DATEADD(YEAR, -1, CONVERT(date, '2025-06-07'));
DECLARE @cs_date Date = CONVERT(DATE, DATEADD(YEAR, DATEDIFF(YEAR, -1, CONVERT(DATE, GETDATE())) - 1, 0));
DECLARE @ce_date Date = '2025-06-07';

WITH FilteredSales AS (
    SELECT  
        f.Retailer_ID,
        f.Game_Number,
        f.Date,
        ISNULL(f.Validation_Based_Sales_Amount * IIF(f.Game_Number = 65, 1, 0), 0) +
        ISNULL(f.Net_Sales_Amount * IIF(f.Game_Number <> 65, 1, 0), 0) AS "Sales",
        f.Net_Sales_Amount as 'Sales_s',
        f.Gross_Sales_Settles_Count,
        f.Returns_Count,
        f.Megaball_Sales_Amount,
        f.Monsta_Sales_Amount
    FROM Sales.Sales_Facts AS f
    WHERE ((f.[Date] BETWEEN @ps_date and @ce_date)) --and f.Retailer_ID in (100003, 105586) 
), PP as (
    SELECT
        YEAR(p.[Date]) AS [Year],
        p.Retailer_ID,
        SUM(p.Sales) AS [Sales]
    FROM FilteredSales AS p
    GROUP BY
        YEAR(p.[Date]),
        p.Retailer_ID
),
Pivoted AS (
    SELECT 
        Retailer_ID,
        ISNULL([2020], 0) AS [2020],
        ISNULL([2021], 0) AS [2021],
        ISNULL([2022], 0) AS [2022],
        ISNULL([2023], 0) AS [2023],
        ISNULL([2024], 0) AS [2024],
        ISNULL([2025], 0) AS [2025]
    FROM
        PP
    PIVOT
    (
        SUM([Sales])
        FOR [Year] IN ([2020], [2021], [2022], [2023], [2024], [2025])
    ) AS PivotTable
),
Ranks AS (
    SELECT
        Retailer_ID,
        [2020],
        RANK() OVER (ORDER BY [2020] DESC) AS [2020_Rank],
        [2021],
        RANK() OVER (ORDER BY [2021] DESC) AS [2021_Rank],
        [2022],
        RANK() OVER (ORDER BY [2022] DESC) AS [2022_Rank],
        [2023],
        RANK() OVER (ORDER BY [2023] DESC) AS [2023_Rank],
        [2024],
        RANK() OVER (ORDER BY [2024] DESC) AS [2024_Rank],
        [2025],
        RANK() OVER (ORDER BY [2025] DESC) AS [2025_Rank]
    FROM Pivoted
)
SELECT *
FROM Ranks
where Retailer_ID = 105586;