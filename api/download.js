export default async function handler(req, res) {
    const { id, browser, format } = req.query;

    if (!id || !browser) {
        return res.status(400).json({ error: 'Missing extension ID or browser parameter' });
    }

    let downloadUrl = '';

    if (browser === 'chrome') {
        downloadUrl = `https://clients2.google.com/service/update2/crx?response=redirect&os=win&arch=x86-64&os_arch=x86-64&nacl_arch=x86-64&prod=chromiumcrx&prodchannel=unknown&prodversion=2147483647&acceptformat=crx2,crx3&x=id%3D${id}%26uc`;
    } else if (browser === 'edge') {
        downloadUrl = `https://edge.microsoft.com/extensionwebstorebase/v1/crx?response=redirect&x=id%3D${id}%26installsource%3Dondemand%26uc`;
    } else if (browser === 'opera') {
        downloadUrl = `https://addons.opera.com/extensions/download/${id}`;
    } else {
        return res.status(400).json({ error: 'Unsupported browser for proxy' });
    }

    try {
        const response = await fetch(downloadUrl);
        
        if (!response.ok) {
            return res.status(response.status).json({ error: 'Failed to fetch extension from source' });
        }

        let buffer = Buffer.from(await response.arrayBuffer());
        let fileExtension = 'crx';

        // Perform CRX -> ZIP conversion server-side
        if (format === 'zip') {
            fileExtension = 'zip';
            let zipStartOffset = 0;
            
            if (buffer[4] === 2) { // CRX v2
                const publicKeyLength = buffer.readUInt32LE(8);
                const signatureLength = buffer.readUInt32LE(12);
                zipStartOffset = 16 + publicKeyLength + signatureLength;
            } else if (buffer[4] === 3) { // CRX v3
                const publicKeyLength = buffer.readUInt32LE(8);
                zipStartOffset = 12 + publicKeyLength;
            }

            if (zipStartOffset > 0 && zipStartOffset < buffer.length) {
                buffer = buffer.subarray(zipStartOffset);
            }
        }

        res.setHeader('Content-Type', format === 'zip' ? 'application/zip' : 'application/x-chrome-extension');
        res.setHeader('Content-Disposition', `attachment; filename="${id.toLowerCase()}.${fileExtension}"`);
        res.setHeader('Access-Control-Allow-Origin', '*');
        
        return res.status(200).send(buffer);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
