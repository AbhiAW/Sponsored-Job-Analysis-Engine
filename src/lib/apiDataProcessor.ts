// API-based data processor for better server performance
import { JobData, DatabaseStats } from './supabase'

// Function to fetch data from API routes instead of direct Supabase calls
export async function fetchJobDataFromAPI(page: number = 0, pageSize: number = 1000): Promise<{
  data: JobData[]
  hasMore: boolean
  page: number
  pageSize: number
}> {
  try {
    console.log(`📡 API: Fetching page ${page} with ${pageSize} records...`)
    
    const response = await fetch(`/api/jobs?page=${page}&pageSize=${pageSize}`)
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`)
    }
    
    const result = await response.json()
    
    if (result.error) {
      throw new Error(result.error)
    }
    
    console.log(`✅ API: Page ${page} loaded - ${result.data.length} records`)
    return result
    
  } catch (error) {
    console.error(`❌ API Error fetching page ${page}:`, error)
    throw error
  }
}

// Function to fetch sample data from API
export async function fetchSampleDataFromAPI(): Promise<{
  data: JobData[]
  total: number
  isSample: boolean
}> {
  try {
    console.log('📡 API: Fetching sample data...')
    
    const response = await fetch('/api/jobs?sample=true')
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`)
    }
    
    const result = await response.json()
    
    if (result.error) {
      throw new Error(result.error)
    }
    
    console.log(`✅ API: Sample data loaded - ${result.data.length} records`)
    return result
    
  } catch (error) {
    console.error('❌ API Error fetching sample data:', error)
    throw error
  }
}

// Function to get database statistics from API
export async function getDatabaseStatsFromAPI(): Promise<DatabaseStats> {
  try {
    console.log('📡 API: Fetching database statistics...')
    
    const response = await fetch('/api/jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action: 'stats' })
    })
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`)
    }
    
    const result = await response.json()
    
    if (result.error) {
      throw new Error(result.error)
    }
    
    console.log('✅ API: Database statistics loaded')
    return result
    
  } catch (error) {
    console.error('❌ API Error fetching database statistics:', error)
    throw error
  }
}

// Progressive data loading function
export async function loadDataProgressively(
  onProgress: (loaded: number, total: number, isComplete: boolean) => void,
  maxRecords: number = 50000 // Limit to 50k records for better performance
): Promise<JobData[]> {
  try {
    console.log(`🚀 API: Starting progressive data loading (max ${maxRecords} records)...`)
    
    let allData: JobData[] = []
    let page = 0
    const pageSize = 1000
    let hasMore = true
    
    while (hasMore && allData.length < maxRecords) {
      const remainingRecords = maxRecords - allData.length
      const currentPageSize = Math.min(pageSize, remainingRecords)
      
      console.log(`📄 API: Loading page ${page + 1} (${currentPageSize} records)...`)
      
      const result = await fetchJobDataFromAPI(page, currentPageSize)
      
      if (result.data.length === 0) {
        hasMore = false
        break
      }
      
      allData = allData.concat(result.data)
      hasMore = result.hasMore
      
      // Update progress
      onProgress(allData.length, maxRecords, !hasMore)
      
      page++
      
      // Small delay to prevent overwhelming the server
      if (page % 5 === 0) {
        console.log(`⏸️ API: Pausing briefly after ${page} pages...`)
        await new Promise(resolve => setTimeout(resolve, 500))
      }
      
      // Safety check
      if (page > 100) {
        console.log('⚠️ API: Reached maximum page limit')
        break
      }
    }
    
    console.log(`✅ API: Progressive loading completed - ${allData.length} records`)
    return allData
    
  } catch (error) {
    console.error('❌ API Error in progressive loading:', error)
    throw error
  }
}

// Fallback function that tries full data, then sample data
export async function loadDataWithFallback(
  onProgress: (loaded: number, total: number, isComplete: boolean, isSample: boolean) => void
): Promise<{ data: JobData[], isSample: boolean }> {
  try {
    console.log('🚀 API: Attempting full data load with fallback...')
    
    // Try to load up to 50k records progressively
    const fullData = await loadDataProgressively(
      (loaded, total, isComplete) => onProgress(loaded, total, isComplete, false),
      50000
    )
    
    if (fullData.length > 0) {
      console.log(`✅ API: Full data loaded successfully - ${fullData.length} records`)
      return { data: fullData, isSample: false }
    }
    
    throw new Error('No full data received')
    
  } catch (error) {
    console.log('🔄 API: Full data failed, trying sample data...')
    
    try {
      const sampleResult = await fetchSampleDataFromAPI()
      
      if (sampleResult.data.length > 0) {
        console.log(`✅ API: Sample data loaded successfully - ${sampleResult.data.length} records`)
        onProgress(sampleResult.data.length, sampleResult.data.length, true, true)
        return { data: sampleResult.data, isSample: true }
      }
      
      throw new Error('No sample data received')
      
    } catch (sampleError) {
      console.error('❌ API: Both full and sample data failed:', sampleError)
      throw new Error('Failed to load any data from API')
    }
  }
}
