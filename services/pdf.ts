export async function generatePdfMetadata(options: any) {
  return {
    pageCount: options.pageCount || 100,
    size: options.size || '8.5x11',
    downloadUrl: `/api/index?action=download&id=${options.projectId || 'sample'}`
  };
}
