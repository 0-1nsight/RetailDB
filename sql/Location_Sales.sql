-- DuckDB version of Location_Sales.sql
-- Calculate date ranges for DuckDB

WITH vars AS (
    SELECT
        CURRENT_DATE AS ce_date,
        DATE_TRUNC('year', CURRENT_DATE) AS cs_date,
        (CURRENT_DATE - INTERVAL 1 YEAR) AS pe_date,
        DATE_TRUNC('year', CURRENT_DATE - INTERVAL 1 YEAR) AS ps_date

),
FilteredSales AS (
    SELECT  
        f.Terminal_ID,
        f.Retailer_ID,
        f.Game_Number,
        f.Date,
        CASE 
            WHEN f.Game_Number = 65 THEN COALESCE(f.Validation_Based_Sales_Amount, 0)
            ELSE COALESCE(f.Net_Sales_Amount, 0)
        END AS Sales,
        f.Net_Sales_Amount AS Sales_s,
        f.Gross_Sales_Settles_Count,
        f.Returns_Count,
        f.Megaball_Sales_Amount,
        f.Monsta_Sales_Amount
    FROM Sales.Sales_Facts AS f, vars v
    WHERE (
            (f.Date BETWEEN v.ps_date AND v.pe_date)
            OR
            (f.Date BETWEEN v.cs_date AND v.ce_date)
        )
        AND f.Retailer_ID NOT IN (2, 6)
),
PP AS (
    SELECT
        p.Date,
        p.Retailer_ID,
        p.Game_Number,
        COALESCE(SUM(p.Sales), 0) AS Sales
    FROM FilteredSales p, vars v
    WHERE p.Date BETWEEN v.ps_date AND v.pe_date
    GROUP BY p.Date, p.Retailer_ID, p.Game_Number
),
CC AS (
    SELECT
        c.Date,
        c.Retailer_ID,
        c.Game_Number,
        COALESCE(SUM(c.Sales), 0) AS Sales
    FROM FilteredSales c, vars v
    WHERE c.Date BETWEEN v.cs_date AND v.ce_date
    GROUP BY c.Date, c.Retailer_ID, c.Game_Number
), B AS (
    SELECT PP.Retailer_ID, PP.Game_Number, PP.Date FROM PP
    UNION ALL
    SELECT CC.Retailer_ID, CC.Game_Number, CC.Date FROM CC
), DIM AS (
    SELECT
        B.Retailer_ID,
        s.RetailerName,
        r.ParishName AS Parish,
        B.Game_Number,
        P.Product_Name
    FROM B
    LEFT JOIN Products.Products AS P ON B.Game_Number = P.Product_ID 
    LEFT JOIN Retail.Sales AS S ON B.Retailer_ID = S.RetailerId
    LEFT JOIN Retail.Parish AS r ON S.ParishId = r.ParishId
    GROUP BY
        B.Retailer_ID,
        s.RetailerName,
        r.ParishName,
        B.Game_Number,
        P.Product_Name
), WR AS (
    SELECT 
        B.Retailer_ID,
        B.Game_Number,
        SUM(PP.Sales) AS P_Sales,
        SUM(CC.Sales) AS C_Sales,
        AVG(PP.Sales) AS P_AvG_Sales,
        AVG(CC.Sales) AS C_AvG_Sales
    FROM B
    LEFT JOIN PP ON B.Retailer_ID = PP.Retailer_ID AND B.Game_Number = PP.Game_Number AND B.Date = PP.Date
    LEFT JOIN CC ON B.Retailer_ID = CC.Retailer_ID AND B.Game_Number = CC.Game_Number AND B.Date = CC.Date
    GROUP BY B.Retailer_ID, B.Game_Number
)
SELECT
    DIM.Retailer_ID,
    DIM.RetailerName,
    DIM.Parish,
    DIM.Product_Name,
    COALESCE(SUM(WR.P_Sales), 0) AS Previous_Sales,
    COALESCE(SUM(WR.C_Sales), 0) AS Current_Sales,
    COALESCE(SUM(WR.C_AvG_Sales), 0) AS C_AvG_Sales,
    COALESCE(SUM(WR.P_AvG_Sales), 0) AS P_AvG_Sales
FROM DIM
LEFT JOIN WR ON DIM.Retailer_ID = WR.Retailer_ID AND DIM.Game_Number = WR.Game_Number
GROUP BY
    DIM.Retailer_ID,
    DIM.RetailerName,
    DIM.Parish,
    DIM.Product_Name;