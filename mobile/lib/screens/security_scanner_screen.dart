import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../../core/api_client.dart';

class ScannerScreen extends StatefulWidget {
  const ScannerScreen({super.key});

  @override
  State<ScannerScreen> createState() => _ScannerScreenState();
}

class _ScannerScreenState extends State<ScannerScreen> {
  final ApiClient _apiClient = ApiClient();
  final MobileScannerController _scannerController = MobileScannerController();
  bool _isProcessing = false;

  void _showResultDialog(String title, String message, bool isSuccess) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Row(
          children: [
            Icon(
              isSuccess ? Icons.check_circle : Icons.error,
              color: isSuccess ? Colors.green : Colors.red,
            ),
            const SizedBox(width: 10),
            Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
          ],
        ),
        content: Text(message),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              setState(() {
                _isProcessing = false;
              });
              _scannerController.start();
            },
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }

  Future<void> _processQRCode(String? qrData) async {
    if (qrData == null || qrData.isEmpty) return;
    
    if (_isProcessing) return;
    
    setState(() {
      _isProcessing = true;
    });
    
    _scannerController.stop();

    try {
      // Try parsing as JSON first (Resident QR code)
      bool isJson = false;
      int? residentId;
      try {
        final Map<String, dynamic> data = json.decode(qrData);
        if (data.containsKey('userId')) {
          isJson = true;
          residentId = data['userId'];
        }
      } catch (e) {
        // Not a JSON -> Visitor Token
      }

      if (isJson && residentId != null) {
        // Verify Resident
        final response = await _apiClient.getRequest('/auth/verify-resident/$residentId');
        if (response.statusCode == 200) {
          _showResultDialog('Success', 'Welcome, the gate is opened', true);
        } else {
          final resData = json.decode(response.body);
          _showResultDialog('Error', resData['message'] ?? 'Invalid Resident QR Code', false);
        }
      } else {
        // Verify Visitor
        final response = await _apiClient.postRequest('/visitors/verify', {
          'qr_token': qrData
        });
        
        if (response.statusCode == 200) {
          _showResultDialog('Success', 'Approved Visiteur', true);
        } else {
          final resData = json.decode(response.body);
          _showResultDialog('Error', resData['message'] ?? 'Invalid Visitor QR Code', false);
        }
      }
    } catch (error) {
      _showResultDialog('Error', 'Failed to process QR code. Please try again.', false);
    }
  }

  @override
  void dispose() {
    _scannerController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Security QR Scanner'),
        actions: [
          IconButton(
            icon: const Icon(Icons.flash_on),
            onPressed: () => _scannerController.toggleTorch(),
          ),
          IconButton(
            icon: const Icon(Icons.camera_front),
            onPressed: () => _scannerController.switchCamera(),
          ),
        ],
      ),
      body: Stack(
        children: [
          MobileScanner(
            controller: _scannerController,
            onDetect: (capture) {
              final List<Barcode> barcodes = capture.barcodes;
              for (final barcode in barcodes) {
                _processQRCode(barcode.rawValue);
              }
            },
          ),
          if (_isProcessing)
            Container(
              color: Colors.black54,
              child: const Center(
                child: CircularProgressIndicator(),
              ),
            ),
          // Scanner Overlay
          SafeArea(
            child: Align(
              alignment: Alignment.bottomCenter,
              child: Padding(
                padding: const EdgeInsets.all(32.0),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                  decoration: BoxDecoration(
                    color: Colors.black.withOpacity(0.7),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: const Text(
                    'Scan a QR code to verify',
                    style: TextStyle(color: Colors.white, fontSize: 16),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
