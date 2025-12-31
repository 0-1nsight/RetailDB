import os
import duckdb
import pandas as pd
import polars as pl
from sqlalchemy import create_engine
from concurrent.futures import ThreadPoolExecutor


def ext_diff(cst, schema, tbl, dbp):
    # Establish connection to DuckDB
    cnx = duckdb.connect(dbp)
   
    
    if schema == 'Sales'and tbl == 'Sales_Facts':
        print(f"Extracting data from {schema}.{tbl}....")
        s_e = cnx.execute(f""" select MIN(f.Date) as 'ST', MAX(f.Date) as 'EN' FROM {schema}.{tbl} as f """).fetch_df()
       
        print(s_e['EN'][0])
        # query = f"""Select * from {schema}.{tbl} where Date > '{s_e['EN'][0]}'"""

        # for chunk in pd.read_sql_query(query, cst, chunksize=10000):
        #     print(chunk.tail(1))
        #     # Convert the pandas DataFrame to a Polars DataFrame
        #     pl_chunk = pl.from_pandas(chunk)
        #     if len(pl_chunk) == 0:
        #         print(f"No new data to append for {schema}.{tbl}.")
        #         break
        #     # Append chunks to the DuckDB table
        #     cnx.execute(f"INSERT INTO {schema}.{tbl} SELECT * FROM pl_chunk")

    elif (schema == 'Sales'and tbl != 'Sales_Facts') or schema == 'Products' and tbl == 'Features':
        pass
    elif tbl.endswith('_History'):
        pass
        # s_e = cnx.execute(f""" select MAX(f.Date) as 'EN' FROM {schema}.{tbl} as f """).fetch_df()
        # # print(f"Current data range in {schema}.{tbl}: {s_e['ST'][0]} to {s_e['EN'][0]}")
        # print(F'table {schema}.{tbl} last key is {s_e['EN'][0]}')
        # # print(f"Skipping historical table {schema}.{tbl}.")

        # print(f"Extracting data from {schema}.{tbl}...")
        # query = f"SELECT * FROM {schema}.{tbl} WHERE Key > {s_e['EN'][0]} OPTION (MAXRECURSION 0);"
        # df = pl.read_database_uri(query, cst)
        # Append the DataFrame to the DuckDB table

    elif schema == 'Reports':
        pass
        # s_e = cnx.execute(f""" select MAX(f.Key) as 'EN' FROM {schema}.{tbl} as f """).fetch_df()
        # # print(f"Current data range in {schema}.{tbl}: {s_e['ST'][0]} to {s_e['EN'][0]}")
        # print(F'table {schema}.{tbl} last key is {s_e['EN'][0]}')
        # print(f"Skipping historical table {schema}.{tbl}.")

        # print(f"Extracting data from {schema}.{tbl}...")
        # query = f"SELECT * FROM {schema}.{tbl} WHERE Key > {s_e['EN'][0]} OPTION (MAXRECURSION 0);"
        # df = pl.read_database_uri(query, cst)
        # Append the DataFrame to the DuckDB table

    else:

        pass
        # Extract data from SQL Server
        # print(f"Extracting data from {schema}.{tbl}...")
        # query = f"SELECT * FROM {schema}.{tbl} OPTION (MAXRECURSION 0);"
        # df = pl.read_database_uri(query, cst)
        # Append the DataFrame to the DuckDB table


        # # Check if the table exists
        # table_exists = cnx.execute(
        #     f"""
        #     SELECT COUNT(*) 
        #     FROM information_schema.tables 
        #     WHERE table_name = '{tbl}' AND table_schema = '{schema}'
        #     """
        # ).fetchone()[0]

        # if table_exists == 0:
        #     # Create the table if it doesn't exist
        #     cnx.execute(f"CREATE TABLE {schema}.{tbl} AS SELECT * FROM df")
        #     print(f"Table {schema}.{tbl} created in DuckDB.")
        # else:
        #     # Insert data into the existing table
        #     cnx.execute(f"INSERT INTO {schema}.{tbl} SELECT * FROM df")
        #     print(f"Data inserted into existing table {schema}.{tbl}.")


def ex_schma(conn_string):
    """Extract schema information from SQL Server."""
    query = f"""
        
        SELECT SCHEMA_NAME, schema_owner 
        FROM INFORMATION_SCHEMA.SCHEMATA
        WHERE schema_owner = 'dbo'
        
    """
    # Create SQLAlchemy engine
    engine = create_engine(conn_string)
    with engine.connect() as conn:
        df = pd.read_sql(query, conn)
    return df

def extract_data_to_parquet(query, connection_string, output_file):
    """Extract data from SQL Server and save it to Parquet format."""
    df = pl.read_database_uri(query, connection_string)
    # Save DataFrame to Parquet
    df.write_parquet(output_file)

def load_parquet_to_duckdb(parquet_file, duckdb_file, table_name, schema):
    """Load Parquet data into DuckDB, creating the table if it doesn't exist."""
    conn = duckdb.connect(duckdb_file)
    # Check if the table exists within a specific schema
    table_exists = conn.execute(
        f"""
        SELECT COUNT(*) 
        FROM information_schema.tables 
        WHERE table_name = '{table_name}' AND table_schema = '{schema}'
        """
    ).fetchone()[0]

    if table_exists == 0:
        # Create the table if it doesn't exist
        conn.execute(f"CREATE SCHEMA IF NOT EXISTS {schema};")
        conn.execute(f"CREATE TABLE {schema}.{table_name} AS SELECT * FROM parquet_scan('{parquet_file}')")
        print(f"Creating table {schema}.{table_name} in DuckDB with schema: {schema}")
    # else:
    #     # Insert data into the existing table
    #     conn.execute(f"INSERT INTO {schema}.{table_name} SELECT * FROM parquet_scan('{parquet_file}')")
    #     print(f"Appending data to table {schema}.{table_name} in DuckDB")

    conn.close()

def get_table_names(connection_string, schema):
    """Retrieve all table names from the specified schema using SQLAlchemy."""
    query = f"""
    SELECT TABLE_NAME
    FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_SCHEMA = '{schema}'
    """
    # Create SQLAlchemy engine
    engine = create_engine(connection_string)
    with engine.connect() as conn:
        df = pd.read_sql(query, conn)
    return df['TABLE_NAME'].tolist()

def transfer_table_data(table_name, connection_string, duckdb_file, parquet_dir, schema):
    """Transfer data for a single table using SQLAlchemy."""
    # os.makedirs(parquet_dir, exist_ok=True)
    # query = f"SELECT * FROM {schema}.{table_name} OPTION (MAXRECURSION 0);"
    # output_file = os.path.join(parquet_dir, f"{table_name}.parquet")
    
    # try:
    #     # Extract data to Parquet
    #     extract_data_to_parquet(query, connection_string, output_file)
    # except Exception as e:
    #     print(f"Error extracting data for table {table_name}: {e}")

    try:
        # Load into DuckDB
        # load_parquet_to_duckdb(output_file, duckdb_file, table_name, schema)
        ext_diff(connection_string, schema, table_name, duckdb_file)
    except Exception as e:
        print(f"Error loading data into DuckDB for table {table_name}: {e}")
        
def transfer_all_tables(schema, connection_string, duckdb_file, parquet_dir, num_threads=4):
    """Transfer data for all tables in the schema using SQLAlchemy."""
    table_names = get_table_names(connection_string, schema)

    with ThreadPoolExecutor(max_workers=num_threads) as executor:
        for table_name in table_names:
            executor.submit(transfer_table_data, table_name, connection_string, duckdb_file, parquet_dir, schema)

if __name__ == "__main__":
    # MSSQL connection string using SQLAlchemy format
    connection_string = "mssql+pyodbc://BASU:Y6L1YDNXX8P4@10.8.203.233/Svlretail?driver=ODBC+Driver+17+for+SQL+Server"
    dbp = r'C:\\Users\\rnd62732\\OneDrive - IGT PLC\\Documents\\Work\\VS Code\\Streamlit Dashboard\\DB\\data_src.db'

    # Extract schema information
    sql = ex_schma(connection_string)['SCHEMA_NAME'].tolist()
  
    cx = duckdb.connect(dbp)
    dk = cx.execute("SELECT schema_name FROM information_schema.schemata WHERE catalog_name = 'data_src'").fetch_df()['schema_name'].tolist()

    schemas = set(sql).intersection(set(dk))

    # # Transfer data
    for s in schemas:
        transfer_all_tables(s, connection_string, dbp, parquet_dir="./PQ/parquet_files")

    # ext_diff(connection_string, 'Reports', 'Suppression_Impact', dbp)


    

    # with create_engine(connection_string).connect() as conn:
    #     # Get the list of schemas
    #     query = """
    #         SELECT *
    #         FROM Sales.Sales_Facts as f
    #         WHERE f.Date between '2024-12-18' and '2024-12-31'
    #     """
    #     sales_fill = pd.read_sql(query, conn)
        
    # cx.execute(""" INSERT INTO Sales.Sales_Facts Select * from sales_fill""")

    # df = cx.execute("""
    #     WITH FilteredSales AS (
    #         SELECT  
    #             Retailer_ID,
    #             Date,
    #             CASE  
    #                 WHEN Game_Number = 65 THEN Validation_Based_Sales_Amount  
    #                 ELSE Net_Sales_Amount  
    #             END AS Sales,
    #             Gross_Sales_Settles_Count,
    #             Returns_Count,
    #             Megaball_Sales_Amount,
    #             Monsta_Sales_Amount
    #         FROM Sales.Sales_Facts
    #         WHERE Date BETWEEN (CURRENT_DATE - INTERVAL 2 YEAR) AND CURRENT_DATE
    #     ),
    #     ActiveLocations AS (
    #         SELECT DISTINCT Date, RetailerId
    #         FROM Reports.Active_Locations
    #         WHERE Date BETWEEN (CURRENT_DATE - INTERVAL 2 YEAR) AND CURRENT_DATE
    #     ),
    #     AggregatedSales AS (
    #         SELECT
    #             Date,  
    #             Retailer_ID,
    #             SUM(Sales) AS Total_Sales,
    #             SUM(Megaball_Sales_Amount) AS Megaball_Sales,
    #             SUM(Monsta_Sales_Amount) AS Monstaball_Sales,
    #             SUM(Gross_Sales_Settles_Count - Returns_Count) AS Tickets
    #         FROM FilteredSales
    #         GROUP BY Date, Retailer_ID
    #     )
    #     SELECT
    #         YEAR(a.Date) AS Year,
    #         MONTH(a.Date) AS Month,
    #         DAY(a.Date) AS Day,
    #         SUM(a.Total_Sales) AS Total_Sales
    #     FROM AggregatedSales AS a
    #     WHERE DATE BETWEEN '2024-12-01' AND '2024-12-31'
    #     GROUP BY 
    #         YEAR(a.Date), 
    #         MONTH(a.Date), 
    #                 DAY(a.Date)
    #     ORDER BY 
    #         YEAR(a.Date), 
    #         MONTH(a.Date), 
    #         DAY;
    # """).fetch_df()
    # print(df)
