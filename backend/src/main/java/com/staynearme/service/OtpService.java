package com.staynearme.service;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();
    private final Random random = new Random();

    public String generateOtp(String phoneNumber) {
        String otp = String.format("%06d", random.nextInt(1000000));
        otpStore.put(phoneNumber, new OtpEntry(otp, System.currentTimeMillis()));
        // In production, send OTP via SMS provider (Twilio, MSG91, etc.)
        System.out.println("OTP for " + phoneNumber + ": " + otp);
        return otp;
    }

    public boolean verifyOtp(String phoneNumber, String otp) {
        OtpEntry entry = otpStore.get(phoneNumber);
        if (entry == null) return false;

        // OTP expires after 5 minutes
        if (System.currentTimeMillis() - entry.timestamp > 5 * 60 * 1000) {
            otpStore.remove(phoneNumber);
            return false;
        }

        if (entry.otp.equals(otp)) {
            otpStore.remove(phoneNumber);
            return true;
        }
        return false;
    }

    private record OtpEntry(String otp, long timestamp) {}
}
