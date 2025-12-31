# import math
import duckdb as db
from datetime import date
from flask_cors import CORS
from flask import Flask, jsonify, request

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

dbp = r'C:\\Users\\rnd62732\\OneDrive - IGT PLC\\Documents\\Work\\VS Code\\Streamlit Dashboard\\DBF\\data_src.db'

def get_db_connection():
    return db.connect(dbp)

def get_date_ranges():
    today = date.today()
    start_of_this_year = date(today.year, 1, 1)
    start_of_last_year = date(today.year - 1, 1, 1)
    ytd_last_year = date(today.year - 1, today.month, today.day)
    return today, start_of_this_year, start_of_last_year, ytd_last_year

# Endpoint to get all KPI data
@app.route('/api/kpi', methods=['GET'])
def get_KPI():
    # Accept both start_date/end_date and start/end for compatibility
    start_date = request.args.get('start_date') or request.args.get('start')
    # print("start_date", start_date)
    end_date = request.args.get('end_date') or request.args.get('end')
    location = request.args.get('location')  # Retailer_ID
    product = request.args.get('product')    # Game_Number
    parish = request.args.get('parish')      # ParishName
    sales_rep = request.args.get('sales_rep')  # SalesRep or similar

    today, start_of_this_year, start_of_last_year, ytd_last_year = get_date_ranges()
    try:
        with get_db_connection() as cx:
            # Build dynamic WHERE clauses for filters
            filters = []
            if start_date and end_date:
                filters.append(f"Date BETWEEN DATE '{start_date}' AND DATE '{end_date}'")
            if location:
                filters.append(f"Retailer_ID = {int(location)}")
            if product:
                filters.append(f"Game_Number = {int(product)}")
            # For parish and sales_rep, need to join with other tables
            parish_join = ""
            parish_filter = ""
            if parish:
                parish_join = "LEFT JOIN Retail.Sales AS S ON Sales_Facts.Retailer_ID = S.RetailerId LEFT JOIN Retail.Parish AS P ON S.ParishId = P.ParishId"
                parish_filter = f"AND P.ParishName = '{parish}'"
            salesrep_join = ""
            salesrep_filter = ""
            if sales_rep:
                salesrep_join = "LEFT JOIN Retail.Sales AS S2 ON Sales_Facts.Retailer_ID = S2.RetailerId"
                salesrep_filter = f"AND S2.SalesRep = '{sales_rep}'"
            # Default date filter if not provided
            if not (start_date and end_date):
                filters.append(f"(Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' OR Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}')")
            filter_clause = " AND ".join(filters) if filters else "1=1"
            # Compose the full query
            kpi_query = f"""
                WITH FilteredSales AS (
                    SELECT  
                        Sales_Facts.Retailer_ID,
                        Sales_Facts.Date,
                        CASE  
                            WHEN Sales_Facts.Game_Number = 65 THEN Sales_Facts.Validation_Based_Sales_Amount  
                            ELSE Sales_Facts.Net_Sales_Amount  
                        END AS Sales,
                        Sales_Facts.Gross_Sales_Settles_Count,
                        Sales_Facts.Returns_Count,
                        Sales_Facts.Megaball_Sales_Amount,
                        Sales_Facts.Monsta_Sales_Amount
                    FROM Sales.Sales_Facts
                    {parish_join}
                    {salesrep_join}
                    WHERE {filter_clause} {parish_filter} {salesrep_filter}
                ),
                ActiveLocations AS (
                    SELECT DISTINCT Date, RetailerId
                    FROM Reports.Active_Locations
                    WHERE (
                        (Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}')
                        OR
                        (Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}')
                    )
                ),
                AggregatedSales AS (
                    SELECT
                        Date,  
                        Retailer_ID,
                        SUM(Sales) AS Total_Sales,
                        SUM(Megaball_Sales_Amount) AS Megaball_Sales,
                        SUM(Monsta_Sales_Amount) AS Monstaball_Sales,
                        SUM(Gross_Sales_Settles_Count - Returns_Count) AS Tickets
                    FROM FilteredSales
                    GROUP BY Date, Retailer_ID
                )
                SELECT  
                    CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN P.Total_Sales END), 0) AS DOUBLE) AS P_Total_Sales,
                    CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}' THEN P.Total_Sales END), 0) AS DOUBLE) AS Total_Sales,
                    CASE 
                        WHEN COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN P.Total_Sales END), 0) = 0 
                        THEN 0
                        ELSE
                        (CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}' THEN P.Total_Sales END), 0) AS DOUBLE) - 
                        CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN P.Total_Sales END), 0) AS DOUBLE)) 
                        / CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN P.Total_Sales END), 1) AS DOUBLE) * 100
                    END AS Percent_Change_Total_Sales,
                    CAST(COALESCE(COUNT(DISTINCT CASE WHEN AL.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN AL.RetailerId END), 0) AS DOUBLE) AS P_Active_Location,  
                    CAST(COALESCE(COUNT(DISTINCT CASE WHEN AL.Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}' THEN AL.RetailerId END), 0) AS DOUBLE) AS Active_Location,
                    CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN P.Tickets END), 0) AS DOUBLE) AS P_Total_Tickets,
                    CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}' THEN P.Tickets END), 0) AS DOUBLE) AS Total_Tickets,
                    CASE 
                        WHEN COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN P.Tickets END), 0) = 0 
                        THEN 0
                        ELSE
                        (CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}' THEN P.Tickets END), 0) AS DOUBLE) - 
                        CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN P.Tickets END), 0) AS DOUBLE)) 
                        / CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN P.Tickets END), 1) AS DOUBLE) * 100
                    END AS Percent_Change_Total_Tickets,
                    CAST(COALESCE(COUNT(DISTINCT CASE WHEN P.Total_Sales > 0 AND P.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN P.Retailer_ID END), 0) AS DOUBLE) AS P_Selling_Locations,
                    CAST(COALESCE(COUNT(DISTINCT CASE WHEN P.Total_Sales > 0 AND P.Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}' THEN P.Retailer_ID END), 0) AS DOUBLE) AS Selling_Locations,
                    CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}' THEN P.Megaball_Sales END), 0) AS DOUBLE) AS P_Megaball_Sales,
                    CAST(COALESCE(SUM(CASE WHEN P.Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}' THEN P.Monstaball_Sales END), 0) AS DOUBLE) AS Monstaball_Sales
                FROM ActiveLocations AL
                LEFT JOIN AggregatedSales P ON AL.RetailerId = P.Retailer_ID AND AL.Date = P.Date;
            """
            kpi = cx.execute(kpi_query).fetch_df()
            kp = kpi.to_dict(orient='dict')
            return jsonify(kp)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Endpoint to get all products
@app.route('/api/products', methods=['GET'])
def get_products():
    # Accept both start_date/end_date and start/end for compatibility
    start_date = request.args.get('start_date') or request.args.get('start')
    end_date = request.args.get('end_date') or request.args.get('end')
    location = request.args.get('location')
    product = request.args.get('product')
    parish = request.args.get('parish')
    sales_rep = request.args.get('sales_rep')
    try:
        with get_db_connection() as cx:
            filters = []
            if start_date and end_date:
                filters.append(f"Date BETWEEN DATE '{start_date}' AND DATE '{end_date}'")
            if location:
                filters.append(f"Retailer_ID = {int(location)}")
            if product:
                filters.append(f"Game_Number = {int(product)}")
            parish_join = ""
            parish_filter = ""
            if parish:
                parish_join = "LEFT JOIN Retail.Sales AS S ON Sales_Facts.Retailer_ID = S.RetailerId LEFT JOIN Retail.Parish AS P ON S.ParishId = P.ParishId"
                parish_filter = f"AND P.ParishName = '{parish}'"
            salesrep_join = ""
            salesrep_filter = ""
            if sales_rep:
                salesrep_join = "LEFT JOIN Retail.Sales AS S2 ON Sales_Facts.Retailer_ID = S2.RetailerId"
                salesrep_filter = f"AND S2.SalesRep = '{sales_rep}'"
            if not (start_date and end_date):
                filters.append("Date BETWEEN DATE '2024-01-01' AND DATE '2025-12-31'")
            filter_clause = " AND ".join(filters) if filters else "1=1"
            query = f"""
                WITH FilteredSales AS (
                    SELECT 
                        Terminal_ID,
                        Retailer_ID,
                        Game_Number,
                        Date,
                        CASE
                            WHEN Game_Number = 65 THEN Validation_Based_Sales_Amount
                            ELSE Net_Sales_Amount
                        END AS Sales,
                        Net_Sales_Amount AS Sales_s
                    FROM Sales.Sales_Facts
                    {parish_join}
                    {salesrep_join}
                    WHERE {filter_clause} {parish_filter} {salesrep_filter}
                )
                SELECT
                    f.Game_Number as ID,
                    p.Product_Name AS name,
                    ROUND(SUM(f.Sales), 2) AS sales
                FROM FilteredSales AS f
                LEFT JOIN Products.Products AS p ON f.Game_Number = p.Product_ID
                GROUP BY
                    f.Game_Number,
                    p.Product_Name
                ORDER BY
                    sales;
            """
            products = cx.execute(query).fetch_df()
            products = products.to_dict(orient='records')
            return jsonify(products)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Endpoint to get all parishes
@app.route('/api/parish', methods=['GET'])
def get_parish():
    # Accepts ?parish=Kingston or ?parish=all (default), ?locations=1,2,3, and date filters
    parish = request.args.get('parish', 'all')
    locations = request.args.get('locations')  # comma-separated string of Retailer_IDs
    start_date = request.args.get('start_date') or request.args.get('start')
    end_date = request.args.get('end_date') or request.args.get('end')
    try:
        with get_db_connection() as cx:
            location_filter = ""
            if locations:
                # Sanitize and build SQL IN clause
                loc_list = [str(int(l.strip())) for l in locations.split(',') if l.strip().isdigit()]
                if loc_list:
                    location_filter = f"AND f.Retailer_ID IN ({','.join(loc_list)})"
            parish_filter = ""
            if parish and parish.lower() != 'all':
                parish_filter = f"AND p.ParishName = '{parish}'"
            # Dynamic date filter
            if start_date and end_date:
                date_filter = f"Date BETWEEN DATE '{start_date}' AND DATE '{end_date}'"
            else:
                date_filter = "Date BETWEEN DATE '2024-01-01' AND DATE '2025-12-31'"
            query = f"""
                WITH FilteredSales AS (
                    SELECT 
                        Terminal_ID,
                        Retailer_ID,
                        Game_Number,
                        Date,
                        CASE
                            WHEN Game_Number = 65 THEN Validation_Based_Sales_Amount
                            ELSE Net_Sales_Amount
                        END AS Sales,
                        Net_Sales_Amount AS Sales_s
                    FROM Sales.Sales_Facts
                    WHERE {date_filter}
                ), P as (
                    SELECT
                        s.RetailerId,
                        s.ParishId,
                        p.ParishName
                    FROM Retail.Sales as s
                    LEFT JOIN Retail.Parish as p on s.ParishId = p.ParishId
                    GROUP BY
                        s.RetailerId,
                        s.ParishId,
                        p.ParishName
                )
                SELECT    
                    p.ParishName as 'name',
                    ROUND(SUM(f.Sales), 2) as 'sales'
                FROM FilteredSales as f
                LEFT JOIN P on f.Retailer_ID = p.RetailerId
                WHERE 1=1 {location_filter} {parish_filter}
                GROUP BY
                    p.ParishName
                ORDER BY
                    p.ParishName;
                """
            products = cx.execute(query).fetch_df()
            products = products.to_dict(orient='records')
            return jsonify(products)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Endpoint to get all monthly sales
@app.route('/api/ms', methods=['GET'])
def get_monthly_sales():
    # Accepts filters: start_date, end_date, location, product, parish, sales_rep
    # Accept both start_date/end_date and start/end for compatibility
    start_date = request.args.get('start_date') or request.args.get('start')
    end_date = request.args.get('end_date') or request.args.get('end')
    location = request.args.get('location')
    product = request.args.get('product')
    parish = request.args.get('parish')
    sales_rep = request.args.get('sales_rep')
    print("start_date", start_date, "end_date", end_date, "location", location, "product", product, "parish", parish, "sales_rep", sales_rep)
    try:
        with get_db_connection() as cx:
            filters = []
            if start_date and end_date:
                filters.append(f"Date BETWEEN DATE '{start_date}' AND DATE '{end_date}'")
            if location:
                filters.append(f"Retailer_ID = {int(location)}")
            if product:
                filters.append(f"Game_Number = {int(product)}")
            parish_join = ""
            parish_filter = ""
            if parish:
                parish_join = "LEFT JOIN Retail.Sales AS S ON Sales_Facts.Retailer_ID = S.RetailerId LEFT JOIN Retail.Parish AS P ON S.ParishId = P.ParishId"
                parish_filter = f"AND P.ParishName = '{parish}'"
            salesrep_join = ""
            salesrep_filter = ""
            if sales_rep:
                salesrep_join = "LEFT JOIN Retail.Sales AS S2 ON Sales_Facts.Retailer_ID = S2.RetailerId"
                salesrep_filter = f"AND S2.SalesRep = '{sales_rep}'"
            if not (start_date and end_date):
                filters.append("Date BETWEEN DATE '2024-01-01' AND DATE '2025-12-31'")
            filter_clause = " AND ".join(filters) if filters else "1=1"
            query = f"""
                WITH FilteredSales AS (
                    SELECT 
                        Terminal_ID,
                        Retailer_ID,
                        Game_Number,
                        Date,
                        CASE
                            WHEN Game_Number = 65 THEN Validation_Based_Sales_Amount
                            ELSE Net_Sales_Amount
                        END AS Sales,
                        Net_Sales_Amount AS Sales_s
                    FROM Sales.Sales_Facts
                    {parish_join}
                    {salesrep_join}
                    WHERE {filter_clause} {parish_filter} {salesrep_filter}
                )
                SELECT 
                    STRFTIME('%Y-%b', Date) AS name,
                    ROUND(SUM(Sales), 2) AS sales
                FROM FilteredSales
                GROUP BY STRFTIME('%Y-%b', Date)
                ORDER BY MIN(Date);
            """
            sd = cx.execute(query).fetch_df()
            mth_sales = sd.to_dict(orient='records')
            return jsonify(mth_sales)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Endpoint to get location sales
@app.route('/api/location_sales', methods=['GET'])
def get_location_sales():
    retailer_id = request.args.get('retailer_id', default=170527, type=int)
    start_date = request.args.get('start_date') or request.args.get('start')
    end_date = request.args.get('end_date') or request.args.get('end')
    today, start_of_this_year, start_of_last_year, ytd_last_year = get_date_ranges()
    try:
        with get_db_connection() as cx:
            # Dynamic date filter
            if start_date and end_date:
                date_filter = f"(f.Date BETWEEN DATE '{start_date}' AND DATE '{end_date}')"
                pp_date_filter = f"(p.Date BETWEEN DATE '{start_date}' AND DATE '{end_date}')"
                cc_date_filter = f"(c.Date BETWEEN DATE '{start_date}' AND DATE '{end_date}')"
            else:
                date_filter = f"((f.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}') OR (f.Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}'))"
                pp_date_filter = f"(p.Date BETWEEN DATE '{start_of_last_year}' AND DATE '{ytd_last_year}')"
                cc_date_filter = f"(c.Date BETWEEN DATE '{start_of_this_year}' AND DATE '{today}')"
            query = f"""
                WITH FilteredSales AS (
                    SELECT 
                        F.Terminal_ID,
                        f.Retailer_ID,
                        f.Game_Number,
                        f.Date,
                        CASE
                            WHEN f.Game_Number = 65 THEN f.Validation_Based_Sales_Amount
                            ELSE f.Net_Sales_Amount
                        END AS Sales,
                        f.Net_Sales_Amount AS Sales_s,
                        f.Gross_Sales_Settles_Count,
                        f.Returns_Count,
                        f.Megaball_Sales_Amount,
                        f.Monsta_Sales_Amount
                    FROM Sales.Sales_Facts AS f
                    WHERE {date_filter}
                      AND f.Retailer_ID NOT IN (2, 6)
                ),
                PP AS (
                    SELECT
                        p.Date,
                        p.Retailer_ID,
                        p.Game_Number,
                        COALESCE(SUM(p.Sales), 0) AS Sales
                    FROM FilteredSales AS p
                    WHERE {pp_date_filter}
                    GROUP BY p.Date, p.Retailer_ID, p.Game_Number
                ),
                CC AS (
                    SELECT
                        c.Date,
                        c.Retailer_ID,
                        c.Game_Number,
                        COALESCE(SUM(c.Sales), 0) AS Sales
                    FROM FilteredSales AS c
                    WHERE {cc_date_filter}
                    GROUP BY c.Date, c.Retailer_ID, c.Game_Number
                ),
                B AS (
                    SELECT PP.Retailer_ID, PP.Game_Number, PP.Date FROM PP
                    UNION ALL
                    SELECT CC.Retailer_ID, CC.Game_Number, CC.Date FROM CC
                ),
                DIM AS (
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
                    GROUP BY B.Retailer_ID, s.RetailerName, r.ParishName, B.Game_Number, P.Product_Name
                ),
                WR AS (
                    SELECT 
                        B.Retailer_ID,
                        B.Game_Number,
                        COALESCE(SUM(PP.Sales), 0) AS P_Sales,
                        COALESCE(SUM(CC.Sales), 0) AS C_Sales,
                        COALESCE(AVG(PP.Sales), 0) AS P_AvG_Sales,
                        COALESCE(AVG(CC.Sales), 0) AS C_AvG_Sales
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
                    CAST(COALESCE(WR.P_Sales, 0) AS DOUBLE) AS P_Sales,
                    CAST(COALESCE(WR.C_Sales, 0) AS DOUBLE) AS C_Sales,
                    CAST(COALESCE(WR.P_AvG_Sales, 0) AS DOUBLE) AS P_AvG_Sales,
                    CAST(COALESCE(WR.C_AvG_Sales, 0) AS DOUBLE) AS C_AvG_Sales
                FROM DIM
                LEFT JOIN WR ON DIM.Retailer_ID = WR.Retailer_ID AND DIM.Game_Number = WR.Game_Number
                WHERE DIM.Retailer_ID = {retailer_id}
            """
            df = cx.execute(query).fetch_df()
            results = df.to_dict(orient='records')
            return jsonify(results)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)

