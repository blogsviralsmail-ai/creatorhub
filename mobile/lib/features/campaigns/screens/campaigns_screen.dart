import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/api/api_client.dart';

class CampaignsScreen extends StatefulWidget {
  const CampaignsScreen({super.key});

  @override
  State<CampaignsScreen> createState() => _CampaignsScreenState();
}

class _CampaignsScreenState extends State<CampaignsScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final ApiClient _api = ApiClient();
  List<dynamic> _campaigns = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadCampaigns();
  }

  Future<void> _loadCampaigns() async {
    try {
      final response = await _api.getCampaignFeed();
      setState(() {
        _campaigns = response.data['campaigns'] ?? [];
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Campaigns'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'Discover'),
            Tab(text: 'Applied'),
            Tab(text: 'Active'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildFeedTab(),
          _buildAppliedTab(),
          _buildActiveTab(),
        ],
      ),
    );
  }

  Widget _buildFeedTab() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_campaigns.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.campaign_outlined, size: 64, color: Colors.grey.shade400),
            const SizedBox(height: 16),
            const Text('No campaigns available', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            const Text('New campaigns will appear here', style: TextStyle(color: AppTheme.textSecondary)),
          ],
        ),
      );
    }
    return RefreshIndicator(
      onRefresh: _loadCampaigns,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _campaigns.length,
        itemBuilder: (context, index) => _buildCampaignCard(_campaigns[index]),
      ),
    );
  }

  Widget _buildAppliedTab() {
    return const Center(child: Text('Your applied campaigns will appear here'));
  }

  Widget _buildActiveTab() {
    return const Center(child: Text('Your active campaigns will appear here'));
  }

  Widget _buildCampaignCard(Map<String, dynamic> campaign) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: campaign['type'] == 'paid' ? AppTheme.successColor.withValues(alpha: 0.1) : AppTheme.warningColor.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    campaign['type']?.toString().toUpperCase() ?? 'PAID',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.bold,
                      color: campaign['type'] == 'paid' ? AppTheme.successColor : AppTheme.warningColor,
                    ),
                  ),
                ),
                const Spacer(),
                if (campaign['budget'] != null)
                  Text(
                    '\u20B9${campaign['budget']['perInfluencerBudget'] ?? campaign['budget']['totalBudget']}',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppTheme.primaryColor),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            Text(campaign['title'] ?? '', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            if (campaign['description'] != null) ...[
              const SizedBox(height: 6),
              Text(campaign['description'], maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(color: AppTheme.textSecondary, fontSize: 13)),
            ],
            const SizedBox(height: 12),
            Row(
              children: [
                const Icon(Icons.people_outline, size: 16, color: AppTheme.textSecondary),
                const SizedBox(width: 4),
                Text('${campaign['appliedCount'] ?? 0} applied', style: const TextStyle(fontSize: 12, color: AppTheme.textSecondary)),
                const Spacer(),
                ElevatedButton(
                  onPressed: () {},
                  style: ElevatedButton.styleFrom(minimumSize: const Size(100, 36)),
                  child: const Text('Apply', style: TextStyle(fontSize: 13)),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }
}
