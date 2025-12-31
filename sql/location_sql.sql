DECLARE @ps_date Date = CONVERT(DATE, DATEADD(YEAR, DATEDIFF(YEAR, -1, CONVERT(DATE, GETDATE())) - 2, 0));
DECLARE @pe_date Date = DATEADD(YEAR, -1, CONVERT(date, '2025-07-13'));
DECLARE @cs_date Date = CONVERT(DATE, DATEADD(YEAR, DATEDIFF(YEAR, -1, CONVERT(DATE, GETDATE())) - 1, 0));
DECLARE @ce_date Date = '2025-07-12';


-- SELECT @cs_date AS 'Current Start Date',
--        @ce_date AS 'Current End Date',
--        @ps_date AS 'Previous Start Date',
--        @pe_date AS 'Previous End Date';


WITH FilteredSales AS (

    SELECT  
        f.Terminal_ID,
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
    WHERE ((f.[Date] BETWEEN @ps_date and @pe_date) or (f.[Date] BETWEEN @cs_date and @ce_date)) --and f.Game_Number = 19 

), PP as (

    SELECT
        p.[Date],
        p.Retailer_ID,
        p.Game_Number,
        COALESCE(SUM(p.Sales), 0) as 'Sales'
    FROM FilteredSales as p
    WHERE (p.[Date] BETWEEN @ps_date and @pe_date)
    GROUP BY
        p.[Date],
        p.Retailer_ID,
        p.Game_Number

), CC AS (

    SELECT
        c.[Date],
        c.Retailer_ID,
        c.Game_Number,
        COALESCE(SUM(c.Sales), 0) AS 'Sales'
    FROM FilteredSales as c 
    WHERE (c.[Date] BETWEEN @cs_date and @ce_date)
    GROUP BY
        c.[Date],
        c.Retailer_ID,
        c.Game_Number

), B as (
    
    SELECT
        PP.Retailer_ID,
        PP.Game_Number,
        pp.[Date]
    FROM PP 

    UNION 

    SELECT
        CC.Retailer_ID,
        CC.Game_Number,
        CC.[Date]
    FROM CC

), DIM as (

    SELECT
        B.Retailer_ID,
        s.RetailerName,
        r.ParishName as Parish,
        B.Game_Number,
        P.Product_Name

    FROM B
    LEFT JOIN Products.Products AS P ON B.Game_Number = P.Product_ID 
    LEFT JOIN Retail.Sales as S ON B.Retailer_ID = S.RetailerId
    LEFT JOIN Retail.Parish as r ON S.ParishId = r.ParishId
    GROUP BY
        B.Retailer_ID,
        s.RetailerName,
        r.ParishName,
        B.Game_Number,
        P.Product_Name

), WR as (

    SELECT
        DATEADD(DAY, 7 - DATEPART(WEEKDAY, B.[Date]), B.[Date]) as 'EOW',
        DATEPART(WEEK, B.[Date]) as 'WK', 
        B.Retailer_ID,
        B.Game_Number,
        SUM(PP.Sales) AS 'P_Sales',
        SUM(CC.Sales) AS 'C_Sales',
        AVG(PP.Sales) AS 'P_AvG_Sales',
        AVG(CC.Sales) AS 'C_AvG_Sales'

    FROM B
    LEFT JOIN PP ON B.Retailer_ID = pp.Retailer_ID and B.Game_Number = PP.Game_Number and B.[Date] = PP.[Date]
    LEFT Join CC ON B.Retailer_ID = CC.Retailer_ID and B.Game_Number = CC.Game_Number and B.[Date] = CC.[Date]
    -- WHERE b.Retailer_ID = 170527
    GROUP BY
        B.Retailer_ID,
        B.Game_Number,
        DATEADD(DAY, 7 - DATEPART(WEEKDAY, B.[Date]), B.[Date]),
        DATEPART(WEEK, B.[Date]) 
)
SELECT
    -- WR.EOW,
    -- DIM.Product_Name,
    -- WR.WK,
    DIM.Retailer_ID,
    DIM.RetailerName,
    DIM.Parish,
    COALESCE(SUM(WR.P_Sales), 0) as 'Previous_Sales',
    COALESCE(SUM(WR.C_Sales), 0) AS 'Current_Sales'
    -- format(COALESCE(SUM(WR.P_Sales), 0), 'c') as 'Previous_Sales',
    -- format(COALESCE(SUM(WR.C_Sales), 0), 'c') AS 'Current_Sales'
    -- COALESCE(SUM(WR.P_AvG_Sales), 0) as 'P_AvG_Sales',
    -- COALESCE(SUM(WR.C_AvG_Sales), 0) as 'C_AvG_Sales'
FROM DIM
LEFT JOIN WR on DIM.Retailer_ID = WR.Retailer_ID and DIM.Game_Number = WR.Game_Number
-- WHERE WR.Game_Number = 19
GROUP BY
    -- WR.EOW,
    -- DIM.Product_Name
    -- WR.WK
    DIM.Retailer_ID,
    DIM.RetailerName,
    DIM.Parish
    -- DIM.Product_Name
ORDER BY
    -- WR.WK
    -- DIm.Product_Name
    Current_Sales DESC;


-- Uncomment the following lines to test the recursive CTE for Active Locations







-- SELECT
--     AL.*
-- FROM Reports.Active_Locations AS AL
-- WHERE AL.Date = '2025-03-31'
-- OPTION (MAXRECURSION 0);



-- SELECT top 50 *
-- FROM Reports.All_Location_History
-- WHERE Reporting_Date = '2025-03-31'