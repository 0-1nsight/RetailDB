SELECT * 
FROM Sales.Sales_Facts as f
WHERE f.[Date] = '2025-07-14' and Retailer_ID = 100007 and f.Returns_Count > 0;