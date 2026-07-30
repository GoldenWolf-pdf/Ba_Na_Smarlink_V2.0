class MockRAGService {
  async ingestFile(storageKey, fileName) {
    // Simulate RAG extraction and indexing (delay)
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return {
      status: "success",
      message: `Đã phân tích thành công ${fileName} vào cơ sở dữ liệu tri thức.`
    };
  }
}

module.exports = new MockRAGService();
