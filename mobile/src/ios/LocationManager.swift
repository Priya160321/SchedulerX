import CoreLocation
import UserNotifications
import Foundation

class LocationManager: NSObject, CLLocationManagerDelegate {
    private let locationManager = CLLocationManager()
    private var geofences: [String: CLCircularRegion] = [:]
    
    override init() {
        super.init()
        locationManager.delegate = self
        locationManager.desiredAccuracy = kCLLocationAccuracyBest
    }
    
    // Request location permissions
    func requestLocationPermissions() {
        locationManager.requestWhenInUseAuthorization()
        locationManager.requestAlwaysAuthorization()
    }
    
    // Add a geofence
    func addGeofence(identifier: String, latitude: CLLocationDegrees, longitude: CLLocationDegrees, radius: CLLocationDistance) {
        let region = CLCircularRegion(
            center: CLLocationCoordinate2D(latitude: latitude, longitude: longitude),
            radius: radius,
            identifier: identifier
        )
        
        region.notifyOnEntry = true
        region.notifyOnExit = true
        
        locationManager.startMonitoring(for: region)
        geofences[identifier] = region
        
        print("Added geofence: \(identifier)")
    }
    
    // Remove a geofence
    func removeGeofence(identifier: String) {
        guard let region = geofences[identifier] else { return }
        locationManager.stopMonitoring(for: region)
        geofences.removeValue(forKey: identifier)
        print("Removed geofence: \(identifier)")
    }
    
    // MARK: - CLLocationManagerDelegate
    
    func locationManager(_ manager: CLLocationManager, didEnterRegion region: CLRegion) {
        print("Entered region: \(region.identifier)")
        showNotification(for: region.identifier, transition: "ENTER")
    }
    
    func locationManager(_ manager: CLLocationManager, didExitRegion region: CLRegion) {
        print("Exited region: \(region.identifier)")
        showNotification(for: region.identifier, transition: "EXIT")
    }
    
    func locationManager(_ manager: CLLocationManager, monitoringDidFailFor region: CLRegion?, withError error: Error) {
        print("Geofence monitoring failed for region \(region?.identifier ?? "unknown"): \(error)")
    }
    
    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        print("Location manager failed with error: \(error)")
    }
    
    // Show a notification when entering/exiting a geofence
    private func showNotification(for regionIdentifier: String, transition: String) {
        // Request notification permissions
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, error in
            if let error = error {
                print("Notification permission error: \(error)")
                return
            }
            
            if granted {
                self.sendNotification(regionIdentifier: regionIdentifier, transition: transition)
            }
        }
    }
    
    private func sendNotification(regionIdentifier: String, transition: String) {
        let content = UNMutableNotificationContent()
        content.title = "Location Alert"
        content.body = "You have \(transition) a location area"
        content.sound = .default
        
        let request = UNNotificationRequest(
            identifier: regionIdentifier,
            content: content,
            trigger: nil
        )
        
        UNUserNotificationCenter.current().add(request) { error in
            if let error = error {
                print("Failed to show notification: \(error)")
            } else {
                print("Notification shown for region: \(regionIdentifier)")
            }
        }
    }
}