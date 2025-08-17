#!/usr/bin/env node

// Frame setup validation test script
// Tests the entire Frame configuration and functionality

import { validateEnvironment, getEnvironmentSummary } from '../lib/env-validation';
import { validateFrameManifest, generateFrameValidationReport } from '../lib/frame-validator';

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
  details?: any;
}

class FrameTestSuite {
  private results: TestResult[] = [];
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_URL || 'http://localhost:3000';
  }

  async runAllTests(): Promise<void> {
    console.log('🧪 Running Frame Setup Tests...\n');

    await this.testEnvironmentVariables();
    await this.testFrameManifest();
    await this.testWebhookEndpoint();
    await this.testFrameMetadata();

    this.printResults();
  }

  private async testEnvironmentVariables(): Promise<void> {
    console.log('📋 Testing Environment Variables...');
    
    try {
      const validation = validateEnvironment();
      const summary = getEnvironmentSummary();
      
      if (validation.isValid) {
        this.addResult('Environment Variables', true);
        console.log('✅ All required environment variables are set');
        
        if (validation.warnings.length > 0) {
          console.log('⚠️  Warnings:');
          validation.warnings.forEach(warning => console.log(`   - ${warning}`));
        }
      } else {
        this.addResult('Environment Variables', false, validation.errors.join(', '));
        console.log('❌ Environment validation failed:');
        validation.errors.forEach(error => console.log(`   - ${error}`));
      }
      
      console.log('\nEnvironment Summary:');
      Object.entries(summary).forEach(([key, value]) => {
        console.log(`   ${key}: ${value || 'NOT SET'}`);
      });
    } catch (error) {
      this.addResult('Environment Variables', false, error instanceof Error ? error.message : 'Unknown error');
    }
    
    console.log('');
  }

  private async testFrameManifest(): Promise<void> {
    console.log('🔗 Testing Frame Manifest Endpoint...');
    
    try {
      const response = await fetch(`${this.baseUrl}/.well-known/farcaster.json`);
      
      if (!response.ok) {
        this.addResult('Frame Manifest Endpoint', false, `HTTP ${response.status}: ${response.statusText}`);
        return;
      }
      
      const manifest = await response.json();
      
      if (manifest.error) {
        this.addResult('Frame Manifest Endpoint', false, `Server error: ${manifest.error}`);
        return;
      }
      
      // Validate the manifest structure
      const validation = validateFrameManifest(manifest);
      
      if (validation.isValid) {
        this.addResult('Frame Manifest Endpoint', true);
        console.log('✅ Frame manifest is valid and accessible');
        
        if (validation.warnings.length > 0) {
          console.log('⚠️  Warnings:');
          validation.warnings.forEach(warning => console.log(`   - ${warning}`));
        }
      } else {
        this.addResult('Frame Manifest Endpoint', false, validation.errors.join(', '));
        console.log('❌ Frame manifest validation failed:');
        validation.errors.forEach(error => console.log(`   - ${error}`));
      }
      
      // Print validation report
      console.log('\n' + generateFrameValidationReport(manifest));
      
    } catch (error) {
      this.addResult('Frame Manifest Endpoint', false, error instanceof Error ? error.message : 'Unknown error');
    }
    
    console.log('');
  }

  private async testWebhookEndpoint(): Promise<void> {
    console.log('🔔 Testing Webhook Endpoint...');
    
    try {
      // Test webhook endpoint with a sample payload
      const samplePayload = {
        header: Buffer.from(JSON.stringify({ fid: 123, key: '0x1234567890abcdef' })).toString('base64url'),
        payload: Buffer.from(JSON.stringify({ 
          event: 'frame_added',
          notificationDetails: { 
            type: 'webhook',
            url: 'https://example.com/webhook'
          }
        })).toString('base64url')
      };
      
      const response = await fetch(`${this.baseUrl}/api/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(samplePayload),
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          this.addResult('Webhook Endpoint', true);
          console.log('✅ Webhook endpoint is accessible and responding');
        } else {
          this.addResult('Webhook Endpoint', false, `Webhook returned error: ${result.error}`);
        }
      } else {
        this.addResult('Webhook Endpoint', false, `HTTP ${response.status}: ${response.statusText}`);
      }
      
    } catch (error) {
      this.addResult('Webhook Endpoint', false, error instanceof Error ? error.message : 'Unknown error');
    }
    
    console.log('');
  }

  private async testFrameMetadata(): Promise<void> {
    console.log('📄 Testing Frame Metadata...');
    
    try {
      const response = await fetch(this.baseUrl);
      
      if (!response.ok) {
        this.addResult('Frame Metadata', false, `HTTP ${response.status}: ${response.statusText}`);
        return;
      }
      
      const html = await response.text();
      
      // Check for Frame metadata in HTML
      if (html.includes('fc:frame')) {
        this.addResult('Frame Metadata', true);
        console.log('✅ Frame metadata found in HTML');
      } else {
        this.addResult('Frame Metadata', false, 'Frame metadata not found in HTML');
      }
      
      // Check for required Frame properties
      const requiredProps = ['fc:frame', 'version', 'imageUrl'];
      const missingProps = requiredProps.filter(prop => !html.includes(prop));
      
      if (missingProps.length === 0) {
        console.log('✅ All required Frame properties are present');
      } else {
        console.log(`⚠️  Missing Frame properties: ${missingProps.join(', ')}`);
      }
      
    } catch (error) {
      this.addResult('Frame Metadata', false, error instanceof Error ? error.message : 'Unknown error');
    }
    
    console.log('');
  }

  private addResult(name: string, passed: boolean, error?: string, details?: any): void {
    this.results.push({
      name,
      passed,
      error,
      details
    });
  }

  private printResults(): void {
    console.log('📊 Test Results Summary');
    console.log('======================\n');
    
    const passed = this.results.filter(r => r.passed).length;
    const total = this.results.length;
    
    this.results.forEach(result => {
      const status = result.passed ? '✅' : '❌';
      console.log(`${status} ${result.name}`);
      if (result.error) {
        console.log(`   Error: ${result.error}`);
      }
    });
    
    console.log(`\n${passed}/${total} tests passed`);
    
    if (passed === total) {
      console.log('\n🎉 All tests passed! Your Frame setup is ready.');
    } else {
      console.log('\n⚠️  Some tests failed. Please fix the issues above before deploying.');
      process.exit(1);
    }
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  const testSuite = new FrameTestSuite();
  testSuite.runAllTests().catch(error => {
    console.error('Test suite failed:', error);
    process.exit(1);
  });
}

export { FrameTestSuite };
