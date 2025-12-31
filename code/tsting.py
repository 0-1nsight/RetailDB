import os
import duckdb
import pandas as pd
import polars as pl
from sqlalchemy import create_engine
from concurrent.futures import ThreadPoolExecutor

dbp = r'C:\\Users\\rnd62732\\OneDrive - IGT PLC\\Documents\\Work\\VS Code\\Streamlit Dashboard\\DB\\data_src.db'

# query = "SELECT * FROM Sales.Sales_Facts where date > '2025-08-01' Limit 10"

cx = duckdb.connect(dbp)
dk = cx.execute("DELETE FROM Sales.Sales_Facts where date > '2025-07-01' ") #.fetch_df() #['schema_name'].tolist()
# dk = cx.execute("ALTER TABLE Sales.Sales_Facts ADD COLUMN Ticket_by_Ticket_Cancels_Count INTEGER;").fetch_df() #['schema_name'].tolist(),
# ADD COLUMN created_at TIMESTAMP;").fetch_df() #['schema_name'].tolist()

# print(dk)