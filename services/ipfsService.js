const { NFTStorage, File } = require('nft.storage');
const fs = require('fs');
const path = require('path');
const mime = require('mime');

/**
 * IPFS Service for uploading files to NFT.Storage
 */
class IPFSService {
    constructor(apiKey) {
        if (!apiKey) {
            throw new Error('NFT.Storage API key is required');
        }
        this.client = new NFTStorage({ token: apiKey });
    }

    /**
     * Upload a file to IPFS
     * @param {Buffer|Blob} fileData - File data to upload
     * @param {string} filename - Name of the file
     * @param {string} mimeType - MIME type of the file
     * @returns {Promise<string>} IPFS CID
     */
    async uploadFile(fileData, filename, mimeType) {
        try {
            console.log(`📤 Uploading ${filename} to IPFS...`);

            const file = new File([fileData], filename, { type: mimeType });
            const cid = await this.client.storeBlob(file);

            console.log(`✅ Uploaded ${filename} to IPFS: ${cid}`);
            return cid;
        } catch (error) {
            console.error(`❌ Error uploading ${filename} to IPFS:`, error);
            throw error;
        }
    }

    /**
     * Upload a GLB file to IPFS
     * @param {Buffer|string} glbData - GLB file data or path
     * @returns {Promise<string>} IPFS CID
     */
    async uploadGLB(glbData) {
        let buffer;
        let filename = 'object.glb';

        if (typeof glbData === 'string') {
            // If it's a file path
            buffer = fs.readFileSync(glbData);
            filename = path.basename(glbData);
        } else {
            buffer = glbData;
        }

        return await this.uploadFile(buffer, filename, 'model/gltf-binary');
    }

    /**
     * Upload a JSON object to IPFS
     * @param {Object} jsonData - JSON data to upload
     * @param {string} filename - Name of the file
     * @returns {Promise<string>} IPFS CID
     */
    async uploadJSON(jsonData, filename = 'data.json') {
        const jsonString = JSON.stringify(jsonData, null, 2);
        const buffer = Buffer.from(jsonString, 'utf-8');
        return await this.uploadFile(buffer, filename, 'application/json');
    }

    /**
     * Upload scene data to IPFS
     * @param {Object} sceneData - Scene data object
     * @returns {Promise<string>} IPFS CID
     */
    async uploadScene(sceneData) {
        return await this.uploadJSON(sceneData, 'scene.json');
    }

    /**
     * Upload metadata JSON to IPFS
     * @param {Object} metadata - NFT metadata object
     * @returns {Promise<string>} IPFS CID
     */
    async uploadMetadata(metadata) {
        return await this.uploadJSON(metadata, 'metadata.json');
    }

    /**
     * Upload an image to IPFS
     * @param {Buffer|string} imageData - Image data or path
     * @param {string} filename - Name of the file
     * @returns {Promise<string>} IPFS CID
     */
    async uploadImage(imageData, filename = 'image.png') {
        let buffer;
        let actualFilename = filename;

        if (typeof imageData === 'string') {
            buffer = fs.readFileSync(imageData);
            actualFilename = path.basename(imageData);
        } else {
            buffer = imageData;
        }

        const mimeType = mime.getType(actualFilename) || 'image/png';
        return await this.uploadFile(buffer, actualFilename, mimeType);
    }

    /**
     * Get IPFS gateway URL for a CID
     * @param {string} cid - IPFS CID
     * @returns {string} Gateway URL
     */
    getGatewayURL(cid) {
        return `https://nftstorage.link/ipfs/${cid}`;
    }

    /**
     * Get IPFS URI for a CID
     * @param {string} cid - IPFS CID
     * @returns {string} IPFS URI
     */
    getIPFSURI(cid) {
        return `ipfs://${cid}`;
    }

    /**
     * Fetch data from IPFS using CID
     * @param {string} cid - IPFS CID
     * @returns {Promise<any>} Data from IPFS
     */
    async fetchFromIPFS(cid) {
        try {
            const url = this.getGatewayURL(cid);
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Failed to fetch from IPFS: ${response.statusText}`);
            }

            const contentType = response.headers.get('content-type');

            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            } else {
                return await response.arrayBuffer();
            }
        } catch (error) {
            console.error(`❌ Error fetching from IPFS (CID: ${cid}):`, error);
            throw error;
        }
    }

    /**
     * Upload complete object package (GLB + metadata)
     * @param {Buffer|string} glbData - GLB file data or path
     * @param {Object} metadata - Object metadata
     * @returns {Promise<{glbCID: string, metadataCID: string}>}
     */
    async uploadObjectPackage(glbData, metadata) {
        console.log('📦 Uploading object package to IPFS...');

        // Upload GLB file
        const glbCID = await this.uploadGLB(glbData);

        // Add GLB reference to metadata
        const completeMetadata = {
            ...metadata,
            animation_url: this.getIPFSURI(glbCID),
            properties: {
                ...metadata.properties,
                glb_cid: glbCID,
            },
        };

        // Upload metadata
        const metadataCID = await this.uploadMetadata(completeMetadata);

        console.log('✅ Object package uploaded successfully');
        console.log(`   GLB CID: ${glbCID}`);
        console.log(`   Metadata CID: ${metadataCID}`);

        return { glbCID, metadataCID };
    }

    /**
     * Upload complete scene package (scene JSON + thumbnail + metadata)
     * @param {Object} sceneData - Scene data object
     * @param {Buffer|string} thumbnailData - Thumbnail image data or path
     * @param {Object} metadata - Scene metadata
     * @returns {Promise<{sceneCID: string, thumbnailCID: string, metadataCID: string}>}
     */
    async uploadScenePackage(sceneData, thumbnailData, metadata) {
        console.log('📦 Uploading scene package to IPFS...');

        // Upload scene JSON
        const sceneCID = await this.uploadScene(sceneData);

        // Upload thumbnail
        const thumbnailCID = await this.uploadImage(thumbnailData, 'thumbnail.png');

        // Add references to metadata
        const completeMetadata = {
            ...metadata,
            image: this.getIPFSURI(thumbnailCID),
            animation_url: this.getIPFSURI(sceneCID),
            properties: {
                ...metadata.properties,
                scene_cid: sceneCID,
                thumbnail_cid: thumbnailCID,
            },
        };

        // Upload metadata
        const metadataCID = await this.uploadMetadata(completeMetadata);

        console.log('✅ Scene package uploaded successfully');
        console.log(`   Scene CID: ${sceneCID}`);
        console.log(`   Thumbnail CID: ${thumbnailCID}`);
        console.log(`   Metadata CID: ${metadataCID}`);

        return { sceneCID, thumbnailCID, metadataCID };
    }
}

module.exports = IPFSService;
