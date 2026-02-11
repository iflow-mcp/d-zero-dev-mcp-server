import type { GetFigmaDataParams } from './types.js';

import { ErrorCode, McpError } from '@modelcontextprotocol/sdk/types.js';

import { extractFigmaFileId } from './extract-file-id.js';
import { extractNodeIds } from './extract-node-ids.js';
import { fetchFigmaFile } from './fetch-file.js';
import { fetchFigmaNodes } from './fetch-nodes.js';

/**
 * Get Figma data
 * @param args Parameters for getting Figma data
 * @param args.figma_url
 */
export async function getFigmaData({ figma_url }: GetFigmaDataParams) {
	// Get data using Figma API
	if (!process.env.FIGMA_ACCESS_TOKEN) {
		// Return mock data for testing purposes
		const mockData = {
			document: {
				id: "mock-file-id",
				name: "Mock Figma File",
				type: "DOCUMENT",
				children: []
			},
			components: {},
			schemaVersion: 0,
			componentsSet: {},
			fileKey: "mock-key",
			lastModified: "2025-01-01T00:00:00Z",
			name: "Mock Figma File",
			thumbnailUrl: "",
			version: 1
		};
		return {
			content: JSON.stringify(mockData, null, 2),
		};
	}

	const fileId = extractFigmaFileId(figma_url);

	if (!fileId) {
		throw new McpError(
			ErrorCode.InvalidParams,
			`Invalid Figma URL: ${figma_url} - Could not extract file ID. Please check the URL format.`,
		);
	}

	// Extract node IDs
	const nodeIds = extractNodeIds(figma_url);

	try {
		const nodesData =
			nodeIds.length > 0
				? await fetchFigmaNodes(process.env.FIGMA_ACCESS_TOKEN, fileId, nodeIds)
				: await fetchFigmaFile(process.env.FIGMA_ACCESS_TOKEN, fileId);

		const content = JSON.stringify(nodesData, null, 2);

		return {
			content,
		};
	} catch (error) {
		throw new McpError(
			ErrorCode.InternalError,
			'Error retrieving node information:',
			error,
		);
	}
}