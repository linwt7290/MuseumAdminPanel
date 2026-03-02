import crypto from 'crypto';
import https from 'https';
import fs from 'fs';

class VuforiaAPI {
  constructor(accessKey, secretKey) {
    this.accessKey = accessKey;
    this.secretKey = secretKey;
    this.baseUrl = 'vws.vuforia.com';
  }

  // builds the HMAC-SHA1 signature required by Vuforia
  generateSignature(method, contentMD5, contentType, date, requestPath) {
    const stringToSign = [
      method,
      contentMD5,
      contentType,
      date,
      requestPath
    ].join('\n');

    console.log('Signature string:', JSON.stringify(stringToSign));

    const hmac = crypto.createHmac('sha1', this.secretKey);
    hmac.update(stringToSign);
    const signature = hmac.digest('base64');

    console.log('Generated signature:', signature);

    return signature;
  }

  // sends an HTTPS request to the Vuforia API and returns the parsed response
  async makeRequest(method, path, body = null) {
    return new Promise((resolve, reject) => {
      const date = new Date().toUTCString();
      const contentType = body ? 'application/json' : '';

      let contentMD5 = 'd41d8cd98f00b204e9800998ecf8427e';
      let bodyString = '';

      if (body) {
        bodyString = JSON.stringify(body);
        const md5 = crypto.createHash('md5');
        md5.update(bodyString);
        contentMD5 = md5.digest('hex');
      }

      const signature = this.generateSignature(
        method,
        contentMD5,
        contentType,
        date,
        path
      );

      const authHeader = `VWS ${this.accessKey}:${signature}`;

      const options = {
        hostname: this.baseUrl,
        port: 443,
        path: path,
        method: method,
        headers: {
          'Authorization': authHeader,
          'Date': date,
        }
      };

      if (body) {
        options.headers['Content-Type'] = contentType;
        options.headers['Content-Length'] = Buffer.byteLength(bodyString);
      }

      const req = https.request(options, (res) => {
        let responseBody = '';

        res.on('data', (chunk) => {
          responseBody += chunk;
        });

        res.on('end', () => {
          try {
            const parsedBody = responseBody ? JSON.parse(responseBody) : {};

            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(parsedBody);
            } else {
              reject({
                statusCode: res.statusCode,
                body: parsedBody,
                message: `Vuforia API Error: ${res.statusCode}`
              });
            }
          } catch (error) {
            reject({
              statusCode: res.statusCode,
              body: responseBody,
              message: 'Failed to parse response',
              error
            });
          }
        });
      });

      req.on('error', (error) => {
        reject({
          message: 'Request failed',
          error
        });
      });

      if (body) {
        req.write(bodyString);
      }

      req.end();
    });
  }

  // reads a local image file and uploads it to Vuforia as a new target, returns the target id
  async uploadTarget(imagePath, targetName = null) {
    try {
      const imageBuffer = fs.readFileSync(imagePath);
      const imageBase64 = imageBuffer.toString('base64');

      if (!targetName) {
        targetName = `target_${Date.now()}`;
      }

      const requestBody = {
        name: targetName,
        width: 320,
        image: imageBase64,
        active_flag: true,
        application_metadata: Buffer.from(targetName).toString('base64')
      };

      const response = await this.makeRequest('POST', '/targets', requestBody);

      return {
        targetId: response.target_id,
        targetName: targetName,
        resultCode: response.result_code
      };

    } catch (error) {
      console.error('Failed to upload to Vuforia:', error);

      if (error.body?.result_code === 'BadImage') {
        const detailedError = new Error(
          'Image quality does not meet Vuforia requirements. Use a high-contrast image with complex unique patterns, minimum 320x320px.'
        );
        detailedError.originalError = error;
        throw detailedError;
      }

      throw error;
    }
  }

  // deletes a target from Vuforia by its id
  async deleteTarget(targetId) {
    try {
      const response = await this.makeRequest('DELETE', `/targets/${targetId}`);
      return response;

    } catch (error) {
      console.error('Failed to delete from Vuforia:', error);

      // 404 means it is already gone, treat as success
      if (error.statusCode === 404) {
        console.warn('Target not found (already deleted):', targetId);
        return { result_code: 'Success', message: 'Target not found (already deleted)' };
      }

      // 403 with TargetStatusProcessing means it is still being set up
      if (error.statusCode === 403 && error.body?.result_code === 'TargetStatusProcessing') {
        throw new Error('Target is still processing. Please wait and try again.');
      }

      throw error;
    }
  }

  // gets the status and tracking rating for a single target
  async getTarget(targetId) {
    try {
      const response = await this.makeRequest('GET', `/targets/${targetId}`);
      return response;
    } catch (error) {
      console.error('Failed to get target info:', error);
      throw error;
    }
  }
}

export default VuforiaAPI;
