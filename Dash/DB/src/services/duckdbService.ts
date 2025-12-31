
import * as duckdb from '@duckdb/duckdb-wasm';
import { SalesData } from '@/context/DataContext';

// Initialize database
let db: duckdb.AsyncDuckDB | null = null;
let conn: duckdb.AsyncDuckDBConnection | null = null;

const JSDELIVR_BUNDLES = "https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@latest/dist";

// Worker and WASM files required for DuckDB initialization
const DUCKDB_BUNDLES: duckdb.DuckDBBundles = {
  mvp: {
    mainModule: `${JSDELIVR_BUNDLES}/duckdb-mvp.wasm`,
    mainWorker: `${JSDELIVR_BUNDLES}/duckdb-browser-mvp.worker.js`,
  },
  eh: {
    mainModule: `${JSDELIVR_BUNDLES}/duckdb-eh.wasm`,
    mainWorker: `${JSDELIVR_BUNDLES}/duckdb-browser-eh.worker.js`,
  },
};

/**
 * Initialize the DuckDB database
 */
export async function initDuckDB() {
  if (db) return db;
  
  try {
    // Select the bundle based on browser compatibility
    const bundle = await duckdb.selectBundle(DUCKDB_BUNDLES);
    // Create a database instance
    const worker = new Worker(bundle.mainWorker);
    const logger = new duckdb.ConsoleLogger();
    db = new duckdb.AsyncDuckDB(logger, worker);
    await db.instantiate(bundle.mainModule);
    
    // Create a connection
    conn = await db.connect();
    
    // Initialize our demo tables
    await createDemoTables();
    console.log('DuckDB initialized successfully');
    return db;
  } catch (error) {
    console.error('Failed to initialize DuckDB:', error);
    throw error;
  }
}

/**
 * Create demo tables with sample data
 */
async function createDemoTables() {
  if (!conn) throw new Error('No database connection');

  try {
    // Create sales_by_date table
    await conn.query(`
      CREATE TABLE sales_by_date AS 
      SELECT 'Jan' as date, 150000 as sales UNION ALL
      SELECT 'Feb' as date, 175000 as sales UNION ALL
      SELECT 'Mar' as date, 163000 as sales UNION ALL
      SELECT 'Apr' as date, 190000 as sales UNION ALL
      SELECT 'May' as date, 210000 as sales UNION ALL
      SELECT 'Jun' as date, 235000 as sales UNION ALL
      SELECT 'Jul' as date, 245000 as sales UNION ALL
      SELECT 'Aug' as date, 255000 as sales UNION ALL
      SELECT 'Sep' as date, 270000 as sales UNION ALL
      SELECT 'Oct' as date, 290000 as sales UNION ALL
      SELECT 'Nov' as date, 310000 as sales UNION ALL
      SELECT 'Dec' as date, 335000 as sales
    `);

    // Create sales_by_product table
    await conn.query(`
      CREATE TABLE sales_by_product AS 
      SELECT 'Coffee' as product, 850000 as sales UNION ALL
      SELECT 'Rum' as product, 620000 as sales UNION ALL
      SELECT 'Jerk Seasoning' as product, 425000 as sales UNION ALL
      SELECT 'Blue Mountain Coffee' as product, 450000 as sales UNION ALL
      SELECT 'Coconut Oil' as product, 140000 as sales
    `);

    // Create sales_by_parish table
    await conn.query(`
      CREATE TABLE sales_by_parish AS 
      SELECT 'Kingston' as parish, 680000 as sales UNION ALL
      SELECT 'St. Andrew' as parish, 540000 as sales UNION ALL
      SELECT 'St. James' as parish, 425000 as sales UNION ALL
      SELECT 'St. Ann' as parish, 385000 as sales UNION ALL
      SELECT 'Portland' as parish, 280000 as sales UNION ALL
      SELECT 'Hanover' as parish, 175000 as sales
    `);

    // Create locations table
    await conn.query(`
      CREATE TABLE locations AS 
      SELECT 1 as id, 'Kingston Store' as name, 680000 as current_sales, 620000 as previous_sales, 9.7 as change, '' as note UNION ALL
      SELECT 2 as id, 'Montego Bay Branch' as name, 540000 as current_sales, 495000 as previous_sales, 9.1 as change, '' as note UNION ALL
      SELECT 3 as id, 'Ocho Rios Shop' as name, 425000 as current_sales, 450000 as previous_sales, -5.6 as change, '' as note UNION ALL
      SELECT 4 as id, 'Negril Outlet' as name, 385000 as current_sales, 350000 as previous_sales, 10.0 as change, '' as note UNION ALL
      SELECT 5 as id, 'Port Antonio Store' as name, 280000 as current_sales, 310000 as previous_sales, -9.7 as change, '' as note
    `);

    console.log('Demo tables created successfully');
  } catch (error) {
    console.error('Error creating demo tables:', error);
    throw error;
  }
}

/**
 * Fetch dashboard data from DuckDB
 */
export async function fetchDashboardData(filters: {
  dateRange?: [Date | null, Date | null];
  location?: string | null;
  product?: string | null;
  parish?: string | null;
}): Promise<SalesData> {
  if (!conn) {
    await initDuckDB();
    if (!conn) throw new Error('Failed to initialize DuckDB connection');
  }

  try {
    // Build location filter if provided
    let locationFilter = '';
    if (filters.location) {
      locationFilter = `WHERE name = '${filters.location}'`;
    }

    // Build product filter if provided
    let productFilter = '';
    if (filters.product) {
      productFilter = `WHERE product = '${filters.product}'`;
    }

    // Build parish filter if provided
    let parishFilter = '';
    if (filters.parish) {
      parishFilter = `WHERE parish = '${filters.parish}'`;
    }

    // Fetch total sales (sum of all sales by date)
    const totalSalesResult = await conn.query(
      `SELECT SUM(sales) as total_sales FROM sales_by_date`
    );
    const totalSales = totalSalesResult.getChild('total_sales').toArray()[0] as number;

    // Fetch location count
    const locationCountResult = await conn.query(
      `SELECT COUNT(*) as location_count FROM locations ${locationFilter}`
    );
    const locationCount = locationCountResult.getChild('location_count').toArray()[0] as number;

    // Calculate average sales per location
    const avgSalePerLocation = totalSales / locationCount;

    // Fetch total products
    const totalProductsResult = await conn.query(
      `SELECT COUNT(*) as total_products FROM sales_by_product ${productFilter}`
    );
    const totalProducts = totalProductsResult.getChild('total_products').toArray()[0] as number;

    // Fetch sales by date data
    const salesByDateResult = await conn.query(`SELECT * FROM sales_by_date`);
    const salesByDate = salesByDateResult.toArray().map(row => ({
      date: row.date as string,
      sales: row.sales as number
    }));

    // Fetch sales by product data
    const salesByProductResult = await conn.query(`SELECT * FROM sales_by_product ${productFilter}`);
    const salesByProduct = salesByProductResult.toArray().map(row => ({
      product: row.product as string,
      sales: row.sales as number
    }));

    // Fetch sales by parish data
    const salesByParishResult = await conn.query(`SELECT * FROM sales_by_parish ${parishFilter}`);
    const salesByParish = salesByParishResult.toArray().map(row => ({
      parish: row.parish as string,
      sales: row.sales as number
    }));

    // Fetch location data
    const locationDataResult = await conn.query(`SELECT * FROM locations ${locationFilter}`);
    const locationData = locationDataResult.toArray().map(row => ({
      id: row.id as number,
      name: row.name as string,
      currentSales: row.current_sales as number,
      previousSales: row.previous_sales as number,
      change: row.change as number,
      note: row.note as string
    }));

    // Generate mock trend data - in a real app, this would come from DuckDB too
    const trendData = {
      totalSales: { trend: [110, 125, 135, 130, 150, 165, 180, 190], change: 12.5 },
      locationCount: { trend: [4, 4, 4, 5, 5, 5, 5, 5], change: 0 },
      avgSalePerLocation: { trend: [110, 115, 120, 110, 125, 135, 140, 150], change: 7.1 },
      totalProducts: { trend: [80, 90, 95, 100, 105, 115, 120, 124], change: 3.3 }
    };

    return {
      totalSales,
      locationCount,
      avgSalePerLocation,
      totalProducts,
      salesByDate,
      salesByProduct,
      salesByParish,
      locationData,
      trends: trendData
    };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
}

/**
 * Update a location note in DuckDB
 */
export async function updateLocationNote(id: number, note: string): Promise<void> {
  if (!conn) {
    await initDuckDB();
    if (!conn) throw new Error('Failed to initialize DuckDB connection');
  }

  try {
    await conn.query(`
      UPDATE locations 
      SET note = '${note}' 
      WHERE id = ${id}
    `);
    console.log(`Note updated for location ID ${id}: ${note}`);
  } catch (error) {
    console.error('Error updating location note:', error);
    throw error;
  }
}
